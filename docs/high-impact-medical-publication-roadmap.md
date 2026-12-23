# Path to a high-impact medical paper

**Status: strategy, not a current clinical claim.** Checked against journal and reporting guidance on 2026-12-23. No publication route guarantees attention or acceptance. The strongest way to earn peer interest is to solve a consequential patient problem with independently verified evidence and conclusions that survive critical review. [Nature Medicine's stated criteria](https://www.nature.com/nm/submission-guidelines/about/aims) emphasize originality, timeliness and impact on an unmet human-health need; its [editorial process](https://www.nature.com/nm/submission-guidelines/editorial-process) weighs advance, soundness, evidential support and broad relevance.

## One clinical question worth building toward

> Among patients with prior myocardial infarction who undergo clinically indicated LGE-CMR and ECG, does a **prespecified, reachability-aware EP measurement** add useful information about future sustained ventricular arrhythmia or sudden cardiac death beyond a conventional clinical baseline, and does it remain calibrated and useful in independent hospitals?

This is a **proposed** question. The current EMIDEC, PTB-XL and MUSIC cohorts do not contain the necessary linked MRI, ECG and future events for the same people. EMIDEC simulation output is not observed patient electrophysiology. No answer to the proposed question is implied by the present repo.

## Evidence ladder

| Phase | Concrete study | Claim allowed after a successful phase | Current state |
| --- | --- | --- | --- |
| 1. Numerical and methods verification | Reproduce all 100 EMIDEC paired analyses; independently compare activation maps and failure cases with a reference solver such as [openCARP](https://opencarp.org/); freeze code, masks, mesh and metrics. | The software computes specified model quantities reproducibly under stated assumptions. | 100-case run complete; reference-solver comparison and independent reviewer reproduction pending. |
| 2. Retrospective linked clinical cohort | Obtain authorized same-patient LGE-CMR, ECG, clinical covariates, treatment and dated outcomes across multiple centers; lock eligibility, prediction time, primary endpoint and comparator before outcome analysis. | A measured association or incremental prediction result in the studied population, if observed. | No such cohort held here. |
| 3. Independent external validation | Freeze model and threshold; evaluate in hospitals and time periods outside development; report selection, missingness, discrimination, calibration, competing risks, subgroup errors and clinical decision value. | Generalization within specified external settings, if supported. | Not started. |
| 4. Prospective clinical impact | Under appropriate ethics and regulatory review, test whether using the model changes decisions and improves patient-important outcomes compared with usual care. | Clinical utility, only if demonstrated. | Not started; no clinical-use claim permitted now. |

## Design choices to settle *before* data analysis

1. **Patient decision:** specify who would use the result, when, and what decision changes. An abstract AUC gain without a decision consequence is unlikely to matter clinically.
2. **Outcome:** define sustained VT/VF, sudden cardiac death, or another single primary endpoint; set a clinically meaningful horizon. Adjudicate outcomes independently of model predictions. Define censoring, transplantation, pump-failure death, and other competing events.
3. **Comparator:** select an accepted clinical baseline using information available at decision time (for example established clinical variables and measured scar burden). Test whether the new EP measure adds value over it, rather than against a weak straw-man model.
4. **Sample size:** have a biostatistician calculate required patients and events for the intended estimand and external validation. Do not infer adequacy from the number of images or ECGs alone. Multiple records from a person must not cross data splits.
5. **Analysis lock:** timestamp the protocol, feature definitions, exclusions, missing-data handling, primary metric, subgroup analyses and statistical plan. Report deviations. The already-inspected PTB-XL fold 10 is exploratory, not a future pristine holdout.
6. **Failure analysis:** prospectively specify no-capture, poor segmentation, model nonidentifiability, out-of-distribution anatomy and inability to return a reliable result. Report abstentions and failures in denominators.
7. **Patient relevance:** assess calibration, absolute risk, harm from false positives/negatives, and decision consequences. A model that ranks well may still be unsafe at a clinical threshold.

For a prediction model, use [TRIPOD+AI](https://www.bmj.com/content/385/bmj-2023-078378) for reporting and [PROBAST+AI](https://www.bmj.com/content/388/bmj-2024-082505) to challenge bias and applicability. For observational cohort reporting, use [STROBE](https://www.strobe-statement.org/). These checklists improve transparency; they do not substitute for sound design or external validation.

## People and infrastructure needed

- **Clinical lead:** cardiac electrophysiologist accountable for the patient question, endpoint meaning and proposed decision. A CMR imaging specialist must review scar/no-reflow segmentation and geometry mapping.
- **Independent methods leads:** biostatistician for sample size, competing risks, calibration and validation; numerical EP scientist for solver/mesh verification; independent site investigator for external replication.
- **Data governance:** institutional approvals, dataset agreements, a secure analysis environment and documented patient linkage. Restricted records should not be moved into this Git repository or a public Vercel app.
- **Reproducibility:** versioned protocol, locked software, source manifests and hashes, analysis code, data dictionary, de-identified aggregate tables, negative results, and a realistic access statement for restricted individual data. [ICMJE recommendations](https://www.icmje.org/recommendations/) address authorship, study registration and data-sharing statements.

## What we can do with the datasets already here

- Publish a **computational methods/software** paper after independent solver verification and external reproduction. Use the ten-case pilot only as illustrations; base results on the complete EMIDEC cohort and clearly distinguish observed anatomy from modeled EP.
- Use all 992 rows of the small [MUSIC metadata](artifacts/music-metadata-feasibility.json) for a **separate**, prespecified longitudinal feasibility analysis after resolving outcome timing and censoring. MUSIC lacks CMR, so it cannot validate the proposed MRI-derived EP marker. The ten selected MUSIC cases are demo vignettes, not a performance study.
- Test ECG measurement logic on independent annotated data such as LUDB and non-overlapping ECG sources. PTB-XL+ is derived from PTB-XL, and the PhysioNet/CinC 2021 set includes PTB-XL, so neither is automatically an independent validation cohort.

## How peers will find and trust the work

First earn trust through a sharp research question, independent collaborators, a frozen protocol, completed external comparisons, explicit negative results and reproducible artifacts. Present completed methods results at a relevant EP or computational cardiology meeting, release a versioned manuscript/preprint when the analyses are ready, and submit to a venue whose readership can use the result. Avoid press claims, grandiose titles and a clinical conclusion stronger than the data. Top editors and reviewers explicitly scrutinize whether controls and evidence support the conclusion ([Nature Medicine reviewer guidance](https://www.nature.com/nm/for-reviewers/writing-your-report)).

**Immediate next gates:** (1) independent openCARP comparison, (2) domain and biostatistical review of the current 100-case methods protocol, (3) identify an institutionally authorized linked clinical cohort and clinical lead. Until gate 3, pursue a methods paper rather than a top-tier clinical efficacy claim.
