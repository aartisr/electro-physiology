#!/usr/bin/env python3
"""Reproducible patient-separated MI-vs-NORM ECG annotation baseline.

The target is an annotation on the recorded ECG, not a future patient outcome.
Uses only six transparent, already published ECG/demographic fields.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import statistics
from pathlib import Path

FEATURES = ("qrs12", "qrsUni", "heartRate", "qtcBazett", "ageBand", "sex")
AGE = {"<40": 30, "40–59": 50, "60–79": 70, "80+": 85}
SEED = 20261223


def sigmoid(value: float) -> float:
    if value >= 0:
        return 1 / (1 + math.exp(-value))
    exponential = math.exp(value)
    return exponential / (1 + exponential)


def auc(labels: list[int], scores: list[float]) -> float:
    if len(set(labels)) != 2:
        raise ValueError("AUC needs both classes")
    ranked = sorted(zip(scores, labels))
    positive_ranks = 0.0
    rank = 1
    while rank <= len(ranked):
        end = rank
        while end < len(ranked) and ranked[end][0] == ranked[rank - 1][0]:
            end += 1
        midrank = (rank + end) / 2
        positive_ranks += midrank * sum(label for _, label in ranked[rank - 1:end])
        rank = end + 1
    positives = sum(labels)
    negatives = len(labels) - positives
    return (positive_ranks - positives * (positives + 1) / 2) / (positives * negatives)


def features(record: dict) -> list[float] | None:
    values = [record[name] for name in FEATURES[:4]]
    if any(value is None for value in values) or record["ageBand"] not in AGE or record["sex"] not in ("Female", "Male"):
        return None
    return [*values, AGE[record["ageBand"]], int(record["sex"] == "Male")]


def cohort(records: list[dict]) -> tuple[list[tuple[dict, int, list[float]]], dict]:
    first_by_patient: dict[int, dict] = {}
    clean_ecgs = 0
    for record in records:
        if not record["qualityFlag"] and not record["pacemakerFlag"]:
            clean_ecgs += 1
            first_by_patient.setdefault(record["patient"], record)
    rows = []
    binary_patients = 0
    missing_predictors = {name: 0 for name in FEATURES}
    for record in first_by_patient.values():
        labels = record["classes"]
        target = 0 if labels == ["NORM"] else 1 if "MI" in labels and "CD" not in labels and "NORM" not in labels else None
        if target is None:
            continue
        binary_patients += 1
        for name in FEATURES[:4]:
            missing_predictors[name] += record[name] is None
        missing_predictors["ageBand"] += record["ageBand"] not in AGE
        missing_predictors["sex"] += record["sex"] not in ("Female", "Male")
        vector = features(record)
        if vector is not None:
            rows.append((record, target, vector))
    flow = {
        "sourceEcgs": len(records),
        "ecgsWithoutListedQualityOrPacemakerFlag": clean_ecgs,
        "patientsWithAtLeastOneSuchEcg": len(first_by_patient),
        "firstEcgPerPatientWithBinaryLabel": binary_patients,
        "binaryPatientsExcludedForAnyMissingPredictor": binary_patients - len(rows),
        "missingOrOutOfRangePredictorCountsAmongBinaryPatients": missing_predictors,
        "analyzedPatients": len(rows),
    }
    return rows, flow


def threshold_for_balanced_accuracy(labels: list[int], scores: list[float]) -> float:
    positives = sum(labels)
    negatives = len(labels) - positives
    best = (-1.0, 0.5)
    for threshold in sorted(set(scores)):
        tp = sum(label == 1 and score >= threshold for label, score in zip(labels, scores))
        tn = sum(label == 0 and score < threshold for label, score in zip(labels, scores))
        balanced = (tp / positives + tn / negatives) / 2
        if balanced > best[0]:
            best = (balanced, threshold)
    return best[1]


def evaluate(rows: list[tuple[dict, int, list[float]]], scores: list[float], threshold: float) -> dict:
    labels = [row[1] for row in rows]
    tp = sum(y == 1 and p >= threshold for y, p in zip(labels, scores))
    tn = sum(y == 0 and p < threshold for y, p in zip(labels, scores))
    fp = sum(y == 0 and p >= threshold for y, p in zip(labels, scores))
    fn = sum(y == 1 and p < threshold for y, p in zip(labels, scores))
    ranked = sorted(zip(scores, labels))
    bins = []
    for index in range(5):
        chunk = ranked[index * len(ranked) // 5:(index + 1) * len(ranked) // 5]
        bins.append({"n": len(chunk), "meanScore": round(statistics.mean(score for score, _ in chunk), 3), "observedFraction": round(statistics.mean(y for _, y in chunk), 3)})
    return {
        "n": len(rows), "mi": sum(labels), "norm": len(rows) - sum(labels),
        "auc": round(auc(labels, scores), 3),
        "brier": round(statistics.mean((score - y) ** 2 for score, y in zip(scores, labels)), 3),
        "meanScore": round(statistics.mean(scores), 3), "observedPrevalence": round(statistics.mean(labels), 3),
        "sensitivity": round(tp / (tp + fn), 3), "specificity": round(tn / (tn + fp), 3),
        "precision": round(tp / (tp + fp), 3) if tp + fp else None,
        "confusion": {"tp": tp, "tn": tn, "fp": fp, "fn": fn},
        "calibrationQuintiles": bins,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", type=Path, default=Path("public/research/ptbxl-records.json"))
    parser.add_argument("--output", type=Path, default=Path("public/research/ptbxl-diagnostic-baseline.json"))
    args = parser.parse_args()
    records = json.loads(args.snapshot.read_text())
    rows, selection_flow = cohort(records)
    train = [row for row in rows if row[0]["fold"] <= 8]
    validation = [row for row in rows if row[0]["fold"] == 9]
    test = [row for row in rows if row[0]["fold"] == 10]
    selection_flow["analyzedBySplit"] = {
        name: {"patients": len(split), "mi": sum(row[1] for row in split), "norm": sum(1 - row[1] for row in split)}
        for name, split in (("training", train), ("validation", validation), ("test", test))
    }
    if not train or not validation or not test or any(not {0, 1}.issubset({row[1] for row in split}) for split in (train, validation, test)):
        raise ValueError("Missing a fold or diagnostic class")
    means = [statistics.mean(row[2][j] for row in train) for j in range(len(FEATURES))]
    stds = [statistics.pstdev(row[2][j] for row in train) or 1 for j in range(len(FEATURES))]
    normalized = {id(row[0]): [(value - means[j]) / stds[j] for j, value in enumerate(row[2])] for row in rows}
    def fit(indices: tuple[int, ...]) -> list[float]:
        model = [0.0] * (len(indices) + 1)
        model[0] = math.log(sum(row[1] for row in train) / sum(1 - row[1] for row in train))
        for _ in range(500):
            gradient = [0.0] * len(model)
            for record, target, _ in train:
                vector = normalized[id(record)]
                error = sigmoid(model[0] + sum(model[j + 1] * vector[index] for j, index in enumerate(indices))) - target
                gradient[0] += error
                for j, index in enumerate(indices):
                    gradient[j + 1] += error * vector[index]
            for j in range(len(model)):
                penalty = 0 if j == 0 else .01 * model[j]
                model[j] -= .12 * (gradient[j] / len(train) + penalty)
        return model

    def score(split: list[tuple[dict, int, list[float]]], model: list[float], indices: tuple[int, ...]) -> list[float]:
        return [sigmoid(model[0] + sum(model[j + 1] * normalized[id(record)][index] for j, index in enumerate(indices))) for record, _, _ in split]

    full_indices = tuple(range(len(FEATURES)))
    weights = fit(full_indices)
    val_scores = score(validation, weights, full_indices)
    threshold = threshold_for_balanced_accuracy([row[1] for row in validation], val_scores)
    test_scores = score(test, weights, full_indices)
    test_labels = [row[1] for row in test]
    ecg_scores = score(test, fit((0, 1, 2, 3)), (0, 1, 2, 3))
    demographic_scores = score(test, fit((4, 5)), (4, 5))
    ablations = {
        "ecgOnlyAuc": round(auc(test_labels, ecg_scores), 3),
        "demographicsOnlyAuc": round(auc(test_labels, demographic_scores), 3),
        "qrs12OnlyAuc": round(auc(test_labels, [row[0]["qrs12"] for row in test]), 3),
    }
    rng = random.Random(SEED)
    bootstraps = []
    auc_differences = []
    for _ in range(400):
        indices = [rng.randrange(len(test)) for _ in test]
        labels = [test[i][1] for i in indices]
        if len(set(labels)) == 2:
            combined_auc = auc(labels, [test_scores[i] for i in indices])
            demographic_auc = auc(labels, [demographic_scores[i] for i in indices])
            bootstraps.append(combined_auc)
            auc_differences.append(combined_auc - demographic_auc)
    bootstraps.sort()
    auc_differences.sort()
    output = {
        "schemaVersion": "ptbxl-diagnostic-baseline/v1",
        "target": "MI versus NORM annotation on the same ECG; no future event or treatment outcome",
        "selection": "First eligible ECG per patient by ID; exclude listed signal issues and pacemakers; NORM-only versus MI without CD or NORM; require all six predictors.",
        "selectionFlow": selection_flow,
        "features": list(FEATURES), "ageBandMapping": AGE,
        "training": {"folds": "1–8", "n": len(train), "iterations": 500, "learningRate": .12, "l2": .01},
        "thresholdSelection": {"fold": 9, "rule": "maximize balanced accuracy", "threshold": round(threshold, 4)},
        "validation": evaluate(validation, val_scores, threshold),
        "test": evaluate(test, test_scores, threshold),
        "testAblations": ablations,
        "testAucBootstrap95": [round(bootstraps[10], 3), round(bootstraps[-11], 3)],
        "incrementalAucVsDemographics": {
            "difference": round(auc(test_labels, test_scores) - auc(test_labels, demographic_scores), 3),
            "pairedBootstrap95": [round(auc_differences[10], 3), round(auc_differences[-11], 3)],
        },
        "bootstrapResamples": len(bootstraps), "bootstrapSeed": SEED,
        "weights": [round(weight, 6) for weight in weights],
        "trainMeans": [round(value, 6) for value in means], "trainStds": [round(value, 6) for value in stds],
        "testScores": {str(record["id"]): round(probability, 4) for (record, _, _), probability in zip(test, test_scores)},
        "limits": "Retrospective, selected binary cohort; the target is a dataset annotation and may share signal evidence with predictors. Fold 10 is patient-disjoint but study choices were refined after inspecting this dataset, including fold 10 summaries. Scores are uncalibrated and not clinical probabilities. No prognosis, clinical validity, or external validation.",
    }
    args.output.write_text(json.dumps(output, separators=(",", ":")) + "\n")
    print(f"Trained on {len(train)} patients; validation {len(validation)}; test {len(test)}")
    print(f"Test AUC {output['test']['auc']} (bootstrap 95% {output['testAucBootstrap95']}); Brier {output['test']['brier']}; sensitivity {output['test']['sensitivity']}; specificity {output['test']['specificity']}")


if __name__ == "__main__":
    main()
