#!/usr/bin/env python3
"""Build a compact, attributed PTB-XL record explorer from local PhysioNet files.

This is a snapshot of measurements and annotations at ECG recording time. It
contains no clinical follow-up or prognosis and does not join EMIDEC patients.
"""

from __future__ import annotations

import argparse
import ast
import bisect
import csv
import hashlib
import json
import random
import statistics
from collections import Counter
from pathlib import Path


CLASSES = ("NORM", "MI", "STTC", "CD", "HYP")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def number(value: str | None, low: float, high: float) -> int | None:
    try:
        n = float(value or "")
    except ValueError:
        return None
    return round(n) if low <= n <= high else None


def age_band(value: str | None) -> str:
    age = number(value, 0, 110)
    if age is None:
        return "Unknown"
    if age < 40:
        return "<40"
    if age < 60:
        return "40–59"
    if age < 80:
        return "60–79"
    return "80+"


def features(path: Path, columns: tuple[str, ...]) -> dict[int, dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as source:
        reader = csv.DictReader(source)
        missing = set(columns) - set(reader.fieldnames or ())
        if missing:
            raise ValueError(f"Missing columns in {path}: {sorted(missing)}")
        return {
            int(row["ecg_id"]): {column: row[column] for column in columns}
            for row in reader
            if row["ecg_id"]
        }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ptbxl", type=Path, default=Path("data/ptb-xl/1.0.3"))
    parser.add_argument("--plus", type=Path, default=Path("data/ptb-xl-plus/1.0.1"))
    parser.add_argument("--output", type=Path, default=Path("public/research"))
    args = parser.parse_args()

    database = args.ptbxl / "ptbxl_database.csv"
    statements = args.ptbxl / "scp_statements.csv"
    twelve = args.plus / "features/12sl_features.csv"
    unig = args.plus / "features/unig_features.csv"

    with statements.open(newline="", encoding="utf-8") as source:
        statement_classes = {
            row[""]: row["diagnostic_class"]
            for row in csv.DictReader(source)
            if row["diagnostic_class"] in CLASSES
        }
    twelve_features = features(
        twelve,
        ("ecg_id", "QRS_Dur_Global", "HR_Ventr_Global", "QT_IntBazett_Global"),
    )
    unig_features = features(unig, ("ecg_id", "QRS_Dur_Global"))

    records: list[dict] = []
    with database.open(newline="", encoding="utf-8") as source:
        for row in csv.DictReader(source):
            ecg_id = int(row["ecg_id"])
            patient_id = int(float(row["patient_id"]))
            codes = ast.literal_eval(row["scp_codes"])
            classes = sorted(
                {
                    statement_classes.get(code)
                    for code, likelihood in codes.items()
                    if float(likelihood) >= 50 and statement_classes.get(code)
                }
            )
            twelve_row = twelve_features.get(ecg_id, {})
            unig_row = unig_features.get(ecg_id, {})
            record = {
                "id": ecg_id,
                "patient": patient_id,
                "ageBand": age_band(row["age"]),
                "sex": "Female" if row["sex"] == "0" else "Male" if row["sex"] == "1" else "Unknown",
                "fold": int(row["strat_fold"]),
                "classes": classes,
                "qrs12": number(twelve_row.get("QRS_Dur_Global"), 20, 300),
                "qrsUni": number(unig_row.get("QRS_Dur_Global"), 20, 300),
                "heartRate": number(twelve_row.get("HR_Ventr_Global"), 20, 250),
                "qtcBazett": number(twelve_row.get("QT_IntBazett_Global"), 200, 700),
                "qualityFlag": any(
                    row[column].strip()
                    for column in ("static_noise", "burst_noise", "baseline_drift", "electrodes_problems")
                ),
                "pacemakerFlag": bool(row["pacemaker"].strip()),
            }
            records.append(record)

    records.sort(key=lambda record: record["id"])
    patient_folds: dict[int, int] = {}
    for record in records:
        prior = patient_folds.setdefault(record["patient"], record["fold"])
        if prior != record["fold"]:
            raise ValueError(f"Patient {record['patient']} appears in multiple evaluation folds")
    eligible_qrs = sorted(
        record["qrs12"]
        for record in records
        if record["qrs12"] is not None
        and not record["qualityFlag"]
        and not record["pacemakerFlag"]
    )
    for record in records:
        qrs = record["qrs12"]
        record["qrsPercentile"] = (
            round(100 * (bisect.bisect_left(eligible_qrs, qrs) + bisect.bisect_right(eligible_qrs, qrs)) / (2 * len(eligible_qrs)))
            if qrs is not None and eligible_qrs else None
        )

    class_counts = Counter(label for record in records for label in record["classes"])
    patient_counts = Counter(record["patient"] for record in records)
    first_eligible_by_patient: dict[int, dict] = {}
    for record in records:
        if record["qrs12"] is not None and not record["qualityFlag"] and not record["pacemakerFlag"]:
            first_eligible_by_patient.setdefault(record["patient"], record)
    norm_qrs = [r["qrs12"] for r in first_eligible_by_patient.values() if r["classes"] == ["NORM"]]
    mi_qrs = [r["qrs12"] for r in first_eligible_by_patient.values() if "MI" in r["classes"] and "CD" not in r["classes"] and "NORM" not in r["classes"]]
    norm_median = statistics.median(norm_qrs)
    mi_median = statistics.median(mi_qrs)
    rng = random.Random(20261223)
    bootstrap = sorted(
        statistics.median(rng.choices(mi_qrs, k=len(mi_qrs))) - statistics.median(rng.choices(norm_qrs, k=len(norm_qrs)))
        for _ in range(400)
    )
    fold_sensitivity = {}
    for name, selected_folds in (("training", range(1, 9)), ("validation", (9,)), ("test", (10,))):
        fold_rows = [r for r in first_eligible_by_patient.values() if r["fold"] in selected_folds]
        fold_norm = [r["qrs12"] for r in fold_rows if r["classes"] == ["NORM"]]
        fold_mi = [r["qrs12"] for r in fold_rows if "MI" in r["classes"] and "CD" not in r["classes"] and "NORM" not in r["classes"]]
        fold_sensitivity[name] = {
            "normPatients": len(fold_norm), "miPatients": len(fold_mi),
            "normMedianMs": statistics.median(fold_norm), "miMedianMs": statistics.median(fold_mi),
            "differenceMs": statistics.median(fold_mi) - statistics.median(fold_norm),
        }
    summary = {
        "schemaVersion": "ptbxl-case-explorer/v1",
        "source": "PhysioNet PTB-XL 1.0.3 and PTB-XL+ 1.0.1",
        "license": "CC BY 4.0",
        "attribution": "Wagner et al. (2022), doi:10.13026/kfzx-aw45; Strodthoff et al. (2023), doi:10.13026/g6h6-7g88",
        "purpose": "Retrospective ECG measurements and diagnostic annotations at recording time; no future clinical outcomes.",
        "sourceSha256": {str(path.relative_to(args.ptbxl if path in (database, statements) else args.plus)): sha256(path)
                         for path in (database, statements, twelve, unig)},
        "records": len(records),
        "patients": len(patient_counts),
        "patientsWithMultipleEcgs": sum(count > 1 for count in patient_counts.values()),
        "classCounts": {label: class_counts[label] for label in CLASSES},
        "coverage": {
            "qrs12": sum(r["qrs12"] is not None for r in records),
            "qrsUni": sum(r["qrsUni"] is not None for r in records),
            "listedQualityIssue": sum(r["qualityFlag"] for r in records),
            "pacemakerFlag": sum(r["pacemakerFlag"] for r in records),
        },
        "exploratoryComparison": {
            "method": "First eligible ECG per patient by ECG ID; 12SL QRS; NORM-only vs MI without CD or NORM; exclude listed quality issues and pacemakers; unadjusted, noncausal.",
            "normPatients": len(norm_qrs),
            "miPatients": len(mi_qrs),
            "normMedianMs": norm_median,
            "miMedianMs": mi_median,
            "differenceMs": mi_median - norm_median,
            "bootstrap95LowMs": bootstrap[10],
            "bootstrap95HighMs": bootstrap[389],
            "bootstrapResamples": 400,
            "bootstrapSeed": 20261223,
            "foldSensitivity": fold_sensitivity,
        },
        "qrsReference": {
            "population": "records with valid 12SL QRS, no listed noise/electrode issue, and no pacemaker flag",
            "n": len(eligible_qrs),
            "medianMs": eligible_qrs[len(eligible_qrs) // 2] if eligible_qrs else None,
            "p25Ms": eligible_qrs[len(eligible_qrs) // 4] if eligible_qrs else None,
            "p75Ms": eligible_qrs[3 * len(eligible_qrs) // 4] if eligible_qrs else None,
        },
        "folds": "PTB-XL patient-separated strat_fold: 1–8 training, 9 validation, 10 test",
    }
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "ptbxl-summary.json").write_text(json.dumps(summary, separators=(",", ":")) + "\n")
    (args.output / "ptbxl-records.json").write_text(json.dumps(records, separators=(",", ":")) + "\n")
    print(f"Wrote {len(records)} ECG records from {len(patient_counts)} patients to {args.output}")
    print(f"Valid clean QRS reference: {len(eligible_qrs)} records; median {summary['qrsReference']['medianMs']} ms")


if __name__ == "__main__":
    main()
