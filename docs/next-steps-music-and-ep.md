# Electro-physiology: MUSIC integration and next steps

**Status: 2026-12-23.** This document is the current work plan for the independent `electro-physiology` repository. The MUSIC work below is descriptive research on real patients, **not a validated sudden-death predictor, clinical decision aid, or proof that simulated EP behavior explains patient outcomes**. See the [source catalog](research-data-source-catalog.md), [patient-centered methods](patient-centered-research.md), and [publication program](publication-research-program.md).

## What this round delivered

- Downloaded only the open [MUSIC 1.0.1](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) `subject-info.csv` and two codebooks into Git-ignored `data/music/1.0.1/`; no 90 GB Holter/high-resolution ECG release was downloaded. MUSIC is licensed ODbL 1.0. The local 10-patient pilot manifest remains ignored.
- Extended `scripts/audit-music-metadata.py` to generate the aggregate-only [MUSIC feasibility artifact](artifacts/music-metadata-feasibility.json) with source SHA-256, required-field checks, cause/exit-code reconciliation, baseline completeness, median baseline measurements, and exploratory QRS/LVEF strata. The artifact contains no patient IDs and is safe for the public aggregate route under the stated source attribution.
- Added `/music`, a patient-centered research route displaying the **observed cohort flow and counts** and a browser-only local import of the ten MUSIC pilot cases. The local file is read in the browser; no person-level MUSIC file is bundled with the site or uploaded.
- Connected navigation from ECG/MRI/simulation views and added tests for outcome-code interpretation and public aggregate consistency. Corporate npm configuration and Vercel preset remain in place; no new dependency was installed.

## What the data say, exactly

The metadata have 992 unique patient rows. Cause codes indicate 94 sudden cardiac deaths, 111 pump-failure deaths, and 61 non-cardiac deaths; these sum to the 266 death exits. There are 20 transplant exits and 11 losses to follow-up. **Cause code `0` (726 rows) is not a survivor denominator** because it includes those transplant and loss exits. The strict demo completeness rule retains 684 patients with both ECG modalities marked available and plausible numeric age, QRS and LVEF. One age is masked as `>89`, and three LVEF values are blank; these cannot be treated as ordinary numeric measurements.

The public route's four QRS/LVEF groups are **post-hoc descriptive counts**. They do not adjust for different follow-up times, competing deaths, confounding, site differences, or treatment. No event rate, hazard ratio, AUC, calibration result, individual probability or future-risk estimate is calculated. MUSIC contains no CMR, and its patients cannot be linked to EMIDEC or PTB-XL people. The source page describes median follow-up of 44 months, while a simple median of the metadata's `Follow-up period from enrollment (days)` field is 1,805 days. This mismatch must be resolved against the original publication and field definitions before any survival analysis. `days_4years` appears capped at 1,460 in many records, but its intended use must also be confirmed rather than assumed.

## Prioritized work with completion criteria

### P0 — Establish trustworthy outcome semantics

1. Reconcile `Follow-up period from enrollment (days)`, `days_4years`, cause of death, study exit, and enrollment timing against the [provider documentation](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) and original MUSIC paper. Confirm whether the time field is event/censoring time and how transplantation and loss should enter a competing-risk analysis.
2. Obtain independent review by a heart-failure/EP clinician and a biostatistician. Write a signed or versioned data dictionary for outcome codes and censoring decisions; retain disagreements and their resolution.
3. Add machine checks for impossible or contradictory dates, outcome/exit combinations, duplicate IDs, measurement ranges, and source SHA. Keep rejected rows and reasons in aggregate counts; never silently coerce a code.

**Done when:** two reviewers can independently reconstruct all 992 outcome states and the chosen event-time field from the source/codebook. Until then, no prognosis or survival curve should appear in the app or manuscript.

### P1 — Freeze a real MUSIC research protocol

1. Choose one patient-important primary question and clinically defensible comparator. A candidate is whether a prespecified ECG feature adds information beyond a simple baseline of age, LVEF and established clinical variables for **cause-specific sudden cardiac death**; compare against pump-failure and other death as competing outcomes.
2. Define baseline time, target population, endpoint, prediction horizon, competing events, missing-data strategy, inclusion/exclusion flow, repeat measurements and sample-size/event-count rationale. Have the statistician specify analysis and uncertainty before fitting.
3. Separate exploratory work already done here from future confirmatory work. The 120 ms QRS and 35% LVEF groups were inspected in this dataset, so a claim that they were prospectively locked for MUSIC would be false.
4. Use the full justified cohort rather than the ten-case demo. Report participant/event counts, model coefficients if any, internal validation, calibration, subgroup performance, clinical comparator and uncertainty. Small event counts constrain model complexity. Seek an independent external cohort before generalization claims.

**Done when:** protocol and analysis code are versioned before new model results; final report follows [STROBE](https://www.strobe-statement.org/) for observational work and [TRIPOD+AI](https://www.bmj.com/content/385/bmj-2023-078378) if a prediction model is studied, with a [PROBAST+AI](https://www.bmj.com/content/388/bmj-2024-082505) bias/applicability review.

### P2 — Validate signals and the EP methods independently

1. Use small [LUDB](https://physionet.org/content/ludb/1.0.1/) to check waveform parsing and ECG timing against cardiologist-marked boundaries. Keep its dataset separate from MUSIC prognosis and PTB-XL annotation recovery.
2. Verify the EMIDEC solver against a reference such as [openCARP](https://opencarp.org/) on matched simple and scar geometries, including the v3 reachability loss, earlier-activation cases, mesh convergence and failure modes. The 100-case EMIDEC results remain modeled tissue behavior, not observed arrhythmia outcomes.
3. Test ECG methods on genuinely independent sources, excluding PTB records from the PhysioNet/CinC 2021 collection. Audit label mapping and acquisition differences before calculating cross-source performance.

**Done when:** methods and errors can be reproduced by an investigator outside the development team, with all disagreement and null results reported.

### P3 — Build the linked clinical study that could support a high-impact claim

Secure authorized patient-level LGE-CMR, measured ECG/EGM, clinical covariates, treatment and dated outcomes for the **same people** across centers. Freeze model and endpoint before evaluation; test generalization at independent sites and time periods. Only then assess whether an EP-derived feature adds calibrated and actionable value over established care. A prospective impact study and appropriate ethics/regulatory process would be needed to claim patient benefit. See the [medical publication roadmap](high-impact-medical-publication-roadmap.md).

### Engineering and release gates

- Keep `packages/core` and `packages/react` generic and independent of biodigital-cmr. Provide versioned input/output contracts and adapters for MUSIC, PTB-XL and EMIDEC; do not put dataset-specific clinical interpretations into the EP engine.
- Finish the biodigital-cmr consumer cutover to a released immutable EP package, then test existing dashboard behavior. The repos build independently today, but biodigital-cmr still contains and uses duplicate EP code.
- Maintain the corporate `.npmrc` for **all dependency installation**. Confirm a clean `npm ci` and Vercel build on the intended corporate network. The local Vercel preset build passes; a live deployment has not occurred.
- Keep raw datasets, MUSIC person-level metadata, local pilot manifests and EMIDEC case CSVs Git-ignored. Expose only attributed, minimized aggregate data in the deployed app. Add a public artifact manifest with source hashes, schema versions and reproduction commands for each result.
- Perform browser accessibility, small-screen and local-import checks when browser tooling is available; prior automated build/HTTP checks do not establish visual usability.

## Suggested paper order

1. **Computational methods/software paper:** complete independent solver validation, document the 100-case EMIDEC reachability-aware analysis and publish reproducible code/negative results. The ten-case pilot is an illustration only.
2. **MUSIC observational methods paper:** after P0/P1, answer one prespecified question on all eligible MUSIC patients, including competing outcomes and an external validation plan. The metadata alone can support a focused analysis without the huge waveforms; novelty and clinical relevance still need literature/domain review.
3. **Linked clinical paper:** only after P3 and external validation. No current dataset combination can supply its main claim.

**Stop condition for overclaiming:** if event time, reference EP measurement, independent cohort or clinical comparator is unavailable, state that limitation in the title/abstract and narrow the claim. A publishable negative result is preferable to an unsupported patient-specific prediction.
