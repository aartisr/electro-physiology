#!/usr/bin/env python3
"""Select small, deterministic, local-only demonstration cohorts.

Selection within strata never reads model outputs or MUSIC follow-up outcomes.
This is a feasibility/demo sample, not an evaluation set or a risk study.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path

SEED = "ep-ten-patient-pilot-v1"


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def rank(source: str, identifier: str) -> str:
    return hashlib.sha256(f"{SEED}|{source}|{identifier}".encode()).hexdigest()


def choose(rows: list[dict], source: str, id_key: str, n: int) -> list[dict]:
    if len(rows) < n:
        raise ValueError(f"{source} has {len(rows)} eligible rows; need {n}")
    return sorted(rows, key=lambda row: rank(source, str(row[id_key])))[:n]


def emidec(path: Path) -> dict:
    with path.open(newline="") as source:
        rows = list(csv.DictReader(source))
    if len(rows) != 100 or len({r["caseId"] for r in rows}) != len(rows):
        raise ValueError("Expected the complete 100-case EMIDEC benchmark with unique case IDs")
    groups = {
        "normal": [r for r in rows if r["cohort"] == "NORMAL"],
        "infarctWithoutNoReflow": [r for r in rows if r["cohort"] == "PATHOLOGICAL" and int(r["noReflowVoxels"]) == 0],
        "infarctWithNoReflow": [r for r in rows if r["cohort"] == "PATHOLOGICAL" and int(r["noReflowVoxels"]) > 0],
    }
    quotas = {"normal": 3, "infarctWithoutNoReflow": 3, "infarctWithNoReflow": 4}
    cases = [{"caseId": r["caseId"], "group": group}
             for group, quota in quotas.items()
             for r in choose(groups[group], f"emidec-{group}", "caseId", quota)]
    return {"source": "EMIDEC local 100-case training set", "inputSha256": digest(path),
            "selection": "Fixed 3 normal / 3 infarct without no-reflow / 4 infarct with no-reflow; rank IDs by SHA-256; no model-output selection.",
            "eligibleByGroup": {name: len(group) for name, group in groups.items()}, "cases": cases}


def ptbxl(path: Path) -> dict:
    rows = json.loads(path.read_text())
    first_by_patient: dict[int, dict] = {}
    for row in sorted(rows, key=lambda r: r["id"]):
        if not row["qualityFlag"] and not row["pacemakerFlag"] and row["qrs12"] is not None:
            first_by_patient.setdefault(row["patient"], row)
    groups = {
        "normFemale": [r for r in first_by_patient.values() if r["classes"] == ["NORM"] and r["sex"] == "Female"],
        "normMale": [r for r in first_by_patient.values() if r["classes"] == ["NORM"] and r["sex"] == "Male"],
        "miFemale": [r for r in first_by_patient.values() if "MI" in r["classes"] and "CD" not in r["classes"] and "NORM" not in r["classes"] and r["sex"] == "Female"],
        "miMale": [r for r in first_by_patient.values() if "MI" in r["classes"] and "CD" not in r["classes"] and "NORM" not in r["classes"] and r["sex"] == "Male"],
    }
    quotas = {"normFemale": 2, "normMale": 3, "miFemale": 3, "miMale": 2}
    cases = [{"patientId": r["patient"], "ecgId": r["id"], "group": group, "fold": r["fold"],
              "ageBand": r["ageBand"], "sex": r["sex"]}
             for group, quota in quotas.items()
             for r in choose(groups[group], f"ptbxl-{group}", "patient", quota)]
    return {"source": "PTB-XL 1.0.3 plus PTB-XL+ 1.0.1 derived snapshot", "inputSha256": digest(path),
            "selection": "First clean non-pacemaker ECG per patient by ID, valid 12SL QRS; 5 NORM-only and 5 MI/no-CD, sex strata fixed at 2F/3M and 3F/2M; SHA-256 rank within strata. No model score selection.",
            "eligibleByGroup": {name: len(group) for name, group in groups.items()}, "cases": cases}


def music(path: Path) -> dict:
    with path.open(newline="", encoding="utf-8-sig") as source:
        rows = list(csv.DictReader(source, delimiter=";"))
    def usable(row: dict) -> bool:
        try:
            return (row["Holter available"].strip() == "1"
                    and row["Hig-resolution ECG available"].strip() == "1"
                    and 18 <= float(row["Age"]) <= 100
                    and 40 <= float(row["QRS duration (ms)"]) <= 250
                    and 5 <= float(row["LVEF (%)"]) <= 85)
        except (KeyError, ValueError):
            return False
    eligible = [r for r in rows if usable(r)]
    selected = choose(eligible, "music", "Patient ID", 10)
    cases = [{"patientId": r["Patient ID"], "age": int(float(r["Age"])),
              "qrsMs": float(r["QRS duration (ms)"]), "lvefPct": float(r["LVEF (%)"]),
              "followUpDays": int(float(r["Follow-up period from enrollment (days)"])),
              "causeOfDeathCode": r["Cause of death"].strip(), "studyExitCode": r["Exit of the study"].strip()}
             for r in selected]
    return {"source": "MUSIC 1.0.1 subject-info.csv only; no waveforms downloaded", "inputSha256": digest(path),
            "selection": "Ten SHA-256-ranked patients with both ECG modalities and plausible complete age/QRS/LVEF; follow-up and outcomes never read for selection. Outcome codes are attached only after selection, for local illustration, never performance estimation.",
            "sourcePatients": len(rows), "eligiblePatients": len(eligible), "cases": cases}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--emidec", type=Path, default=Path("artifacts/generated/ep-emidec-benchmark-cases.csv"))
    parser.add_argument("--ptbxl", type=Path, default=Path("public/research/ptbxl-records.json"))
    parser.add_argument("--music", type=Path, default=Path("data/music/1.0.1/subject-info.csv"))
    parser.add_argument("--output", type=Path, default=Path("artifacts/generated/ten-patient-pilot-manifest.json"))
    args = parser.parse_args()
    manifest = {"schemaVersion": "ep-ten-patient-pilot/v1", "selectionSeed": SEED,
                "purpose": "Local feasibility and illustrative demo only; no performance, prevalence, causal or prognostic claim.",
                "cohortsAreUnlinked": True,
                "cohorts": {"emidec": emidec(args.emidec), "ptbxl": ptbxl(args.ptbxl), "music": music(args.music)}}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(manifest, indent=2) + "\n")
    selected_emidec = {case["caseId"] for case in manifest["cohorts"]["emidec"]["cases"]}
    with args.emidec.open(newline="") as source:
        reader = csv.DictReader(source)
        fields = reader.fieldnames
        pilot_rows = [row for row in reader if row["caseId"] in selected_emidec]
    pilot_csv = args.output.parent / "ten-patient-emidec-cases.csv"
    with pilot_csv.open("w", newline="") as target:
        writer = csv.DictWriter(target, fieldnames=fields)
        writer.writeheader()
        writer.writerows(pilot_rows)
    print(f"Wrote ignored pilot manifest: 10 EMIDEC, 10 PTB-XL, 10 MUSIC cases to {args.output}")
    print(f"Wrote local ten-case EMIDEC demo CSV to {pilot_csv}")
    print("Selection did not use model outputs or MUSIC follow-up outcomes; cohorts cannot be linked.")


if __name__ == "__main__":
    main()
