#!/usr/bin/env python3
"""Audit open MUSIC metadata without publishing person-level rows or fitting a model."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import statistics
from collections import Counter
from pathlib import Path


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def baseline_complete(row: dict) -> bool:
    try:
        return (row["Holter available"].strip() == "1"
                and row["Hig-resolution ECG available"].strip() == "1"
                and 18 <= float(row["Age"]) <= 100
                and 40 <= float(row["QRS duration (ms)"]) <= 250
                and 5 <= float(row["LVEF (%)"]) <= 85)
    except (KeyError, ValueError):
        return False


def observed_outcomes(cohort: list[dict]) -> dict:
    counts = Counter(row["Cause of death"].strip() for row in cohort)
    return {"participants": len(cohort), "noDeathCauseCode0": counts["0"],
            "nonCardiacDeathCode1": counts["1"], "suddenCardiacDeathCode3": counts["3"],
            "pumpFailureDeathCodes6Or7": counts["6"] + counts["7"]}


def numeric_or_none(value: str) -> float | None:
    try:
        return float(value)
    except ValueError:
        return None


def baseline_strata(rows: list[dict]) -> dict:
    qrs = {"under120ms": [], "atLeast120ms": []}
    lvef = {"under35pct": [], "atLeast35pct": [], "missing": []}
    joint = {"qrsUnder120_lvefUnder35": [], "qrsUnder120_lvefAtLeast35": [],
             "qrsAtLeast120_lvefUnder35": [], "qrsAtLeast120_lvefAtLeast35": []}
    for row in rows:
        qrs_key = "under120ms" if float(row["QRS duration (ms)"]) < 120 else "atLeast120ms"
        qrs[qrs_key].append(row)
        raw_lvef = row["LVEF (%)"].strip()
        if not raw_lvef:
            lvef["missing"].append(row)
            continue
        lvef_key = "under35pct" if float(raw_lvef) < 35 else "atLeast35pct"
        lvef[lvef_key].append(row)
        joint[f"qrs{'Under120' if qrs_key == 'under120ms' else 'AtLeast120'}_lvef{'Under35' if lvef_key == 'under35pct' else 'AtLeast35'}"].append(row)
    return {
        "method": "Post-hoc descriptive baseline groups; no time-at-risk adjustment, risk percentage, causal interpretation, or model fitting.",
        "qrs": {key: observed_outcomes(group) for key, group in qrs.items()},
        "lvef": {key: observed_outcomes(group) if len(group) >= 10 else {"participants": len(group), "outcomesSuppressed": True}
                 for key, group in lvef.items()},
        "joint": {key: observed_outcomes(group) for key, group in joint.items()},
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=Path("data/music/1.0.1/subject-info.csv"))
    parser.add_argument("--output", type=Path, default=Path("docs/artifacts/music-metadata-feasibility.json"))
    args = parser.parse_args()
    with args.input.open(newline="", encoding="utf-8-sig") as source:
        rows = list(csv.DictReader(source, delimiter=";"))
    required = {"Patient ID", "Cause of death", "Exit of the study", "Follow-up period from enrollment (days)",
                "Holter available", "Hig-resolution ECG available", "Age", "QRS duration (ms)", "LVEF (%)"}
    if not rows or any(not required.issubset(row) for row in rows):
        raise ValueError("MUSIC metadata is empty or missing required columns")
    if len({row["Patient ID"] for row in rows}) != len(rows):
        raise ValueError("MUSIC metadata has duplicate patient IDs")
    eligible = [row for row in rows if baseline_complete(row)]
    exit_counts = Counter(row["Exit of the study"].strip() for row in rows)
    causes = Counter(row["Cause of death"].strip() for row in rows)
    if set(causes) != {"0", "1", "3", "6", "7"} or set(exit_counts) != {"", "1", "2", "3"}:
        raise ValueError("Unexpected MUSIC outcome or exit code")
    if any((row["Cause of death"].strip() == "0") == (row["Exit of the study"].strip() == "3") for row in rows):
        raise ValueError("Cause of death and study exit codes disagree")
    if any(not row["Follow-up period from enrollment (days)"].strip() for row in rows):
        raise ValueError("Missing MUSIC follow-up duration")
    report = {
        "schemaVersion": "music-metadata-feasibility/v2",
        "source": "PhysioNet MUSIC 1.0.1 subject-info.csv",
        "sourceSha256": sha256(args.input),
        "license": "Open Data Commons Open Database License 1.0",
        "sourcePatients": len(rows), "sourceOutcomeCodes": observed_outcomes(rows),
        "sourceStudyExitCodes": {"blank": exit_counts[""], "lostToFollowUpCode1": exit_counts["1"],
                                 "transplantCode2": exit_counts["2"], "deathCode3": exit_counts["3"]},
        "followUpFieldPresent": sum(bool(row["Follow-up period from enrollment (days)"].strip()) for row in rows),
        "baselineMedians": {"ageYears": statistics.median(value for row in rows if (value := numeric_or_none(row["Age"])) is not None),
                            "qrsMs": statistics.median(float(row["QRS duration (ms)"]) for row in rows),
                            "lvefPct": statistics.median(float(row["LVEF (%)"]) for row in rows if row["LVEF (%)"].strip())},
        "baselineCompleteRule": "Holter and high-resolution ECG present; age 18-100, QRS duration 40-250 ms, LVEF 5-85%; no outcome used for selection.",
        "baselineCompletePatients": len(eligible), "baselineCompleteOutcomeCodes": observed_outcomes(eligible),
        "exploratoryBaselineStrata": baseline_strata(rows),
        "missingOrUnavailableCounts": {
            "ageMaskedMissingOrNonnumeric": sum(numeric_or_none(row["Age"]) is None for row in rows),
            "qrs": sum(not row["QRS duration (ms)"].strip() for row in rows),
            "lvef": sum(not row["LVEF (%)"].strip() for row in rows),
            "noHolter": sum(row["Holter available"].strip() != "1" for row in rows),
            "noHighResolutionEcg": sum(row["Hig-resolution ECG available"].strip() != "1" for row in rows),
        },
        "limits": "Descriptive feasibility only. Cause code 0 includes people lost to follow-up or transplanted, so it is not a survivor count; event time/censoring definitions still require audit. Baseline strata are post-hoc, unadjusted counts with different follow-up times and competing events. No model fitted, no patient-level data published, no claim of discrimination, calibration, causal effect or clinical utility. ECG waveforms not downloaded; no CMR in MUSIC.",
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print(f"MUSIC metadata audit: {len(rows)} patients, {observed_outcomes(rows)['suddenCardiacDeathCode3']} reported SCD events; baseline-complete {len(eligible)} patients. No model fitted.")


if __name__ == "__main__":
    main()
