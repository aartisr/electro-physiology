# Electro Physiology

**Research software for following the evidence from an ECG measurement to a tissue model to an observed outcome.** The current sources describe different groups of people. This project makes that separation visible instead of presenting a simulated mechanism as a prediction for a patient.

The scientific question is whether electrical measurements and a model of injured heart tissue can add useful information about later clinical events **when all three are measured in the same people**. The datasets used here do not yet support that linked test. The app and reusable packages provide tools, exploratory results, and a reproducible path toward it. They are not a diagnostic device, a treatment planner, or a validated prognosis model.

## Explore the evidence

| View | What is shown | What it cannot establish |
| --- | --- | --- |
| [ECG records](https://electro-physiology.vercel.app/) | A curated snapshot of 21,799 recordings from 18,869 pseudonymized people in [PTB-XL 1.0.3](https://physionet.org/content/ptb-xl/1.0.3/), with selected automated measurements from [PTB-XL+ 1.0.1](https://physionet.org/content/ptb-xl-plus/1.0.1/). Original waveforms can be opened from local files. | The annotations describe the ECG at recording time; this source does not tell us what happened to these people later. |
| [MUSIC outcomes](https://electro-physiology.vercel.app/music) | Audited aggregate counts from 992 [MUSIC 1.0.1](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) metadata rows. An optional, ignored ten-case file can show measurements and follow-up from the **same MUSIC person** in the browser. | The displayed strata are descriptive. Event-time and censoring semantics need review before survival analysis. MUSIC contains no matching EMIDEC MRI. |
| [EMIDEC MRI cases](https://electro-physiology.vercel.app/emidec) | Locally generated results from 100 [EMIDEC](https://www.emidec.com/dataset) training masks, with observed segmentation quantities distinguished from modeled activation. | The modeled response is not a measured arrhythmia or outcome, and the cases cannot be joined to PTB-XL or MUSIC people. |
| [Simulation lab](https://electro-physiology.vercel.app/lab) | An interactive electrophysiology model for testing assumptions and interventions. | Its outputs are hypotheses about the model, not findings about a person. |

Start with the [guided evidence journey](https://electro-physiology.vercel.app/journey) for the question, the source behind each view, and the next step. The same routes work locally after installation.

## Results that can be checked today

- **ECG annotation baseline:** A six-feature logistic model evaluated on 821 patient-disjoint PTB-XL fold-10 cases has AUC **0.795** (400-resample patient bootstrap interval **0.761–0.829**) for the selected MI-versus-NORM *recording annotation*. Study choices were refined after examining this dataset, including fold-10 summaries. This is **exploratory internal evaluation**, not external validation, future-event prediction, or clinical utility. The [artifact](public/research/ptbxl-diagnostic-baseline.json) records the 8,271-patient analysis flow, features, splits, calibration, and ablations; the [methods](docs/patient-centered-research.md) explain the caveats.
- **A useful negative check:** In a separate unadjusted comparison, median QRS width differs by **+4 ms** between selected MI and NORM groups overall, but by **0 ms** in fold 10. That weakens a simple stable-effect interpretation. Selection rules, counts, and uncertainty are in the [PTB-XL summary](public/research/ptbxl-summary.json) and [methods](docs/patient-centered-research.md).
- **Observed MUSIC outcomes:** The [metadata audit](docs/artifacts/music-metadata-feasibility.json) reconciles 992 rows to 94 coded sudden cardiac deaths, 111 pump-failure deaths, and 61 non-cardiac deaths, alongside transplant and loss-to-follow-up exits. A cause code of `0` is **not** a clean survivor denominator. No event rate or individual risk estimate is calculated here. The [next-steps plan](docs/next-steps-music-and-ep.md) identifies the unresolved follow-up-time question.
- **Modeled MRI response:** The current [EMIDEC v3 aggregate](docs/artifacts/ep-emidec-benchmark-v3-summary.json) processes 100 locally available training masks and explicitly tracks cells that lose activation reachability. It leaves a paired timing comparison undefined when there are no jointly reached reference cells. This corrects a misleading comparison in the retained [historical artifacts](docs/artifacts/README.md), but has **not** been checked against an independent solver or clinical outcomes.

There is **no verified identity link** across PTB-XL, EMIDEC, and MUSIC. Ten selected examples illustrate the workflow; they cannot substitute for a full-cohort study or create a synthetic same-patient record. See the [case-study boundary](docs/same-patient-case-study.md) and [publication research program](docs/publication-research-program.md).

## Run the app

Use Node **22.22 or later within the 22.x line** and npm. The three `@aartisr` packages are local workspaces; third-party dependencies resolve from public npm. The root package is marked `private` to prevent accidental npm publication of the app, which does not restrict the public site.

```sh
nvm use
npm ci
npm run dev
```

Open <http://localhost:3000>. The committed research summaries and PTB-XL record snapshot work without downloading the raw datasets. Local waveform and MRI case inspection require their respective source files.

Run the source and deployment checks:

```sh
npm run verify:public-deploy
npm test
npm run typecheck
NITRO_PRESET=vercel npm run build
```

The [Vercel deployment guide](docs/vercel-deployment.md) records the current build and route checks. A successful deployment confirms software delivery, not scientific or clinical validity.

## Reproduce with authorized source data

Raw [PTB-XL, PTB-XL+, and EMIDEC](docs/datasets.md) files belong in Git-ignored `data/`. EMIDEC requires personal registration and permits non-commercial scientific research under its stated terms. The MUSIC person-level source, ten-case pilot manifest, and EMIDEC per-case outputs also remain ignored. The derived, record-level PTB-XL explorer snapshot is public, as described below. Obtain each dataset from its provider and observe its license and citation requirements.

```sh
npm run research:snapshot
npm run research:diagnostic-baseline
npm run research:music-audit
npm run benchmark:ep-emidec
npm run benchmark:ep-ptbxl
```

The PTB-XL commands update `public/research/` outputs; review the resulting record-level artifact before publishing it. New EMIDEC case-level outputs default to ignored `artifacts/generated/`. The [dataset guide](docs/datasets.md) gives paths and source hashes; the [artifact index](docs/artifacts/README.md) distinguishes current results from historical ones. The openCARP runner is a template: an independent reference-solver comparison has **not** been completed. The [reproducibility checklist](docs/ep-reproducibility-checklist.md) lists the remaining checks before a software or methods paper.

## Software reuse and independent releases

| Workspace | Role |
| --- | --- |
| [`packages/core`](packages/core) | DOM-free simulation, adapters, and research methods |
| [`packages/react`](packages/react) | Interactive lab, monitoring canvas, and compiled CSS |
| [`packages/research-theme`](packages/research-theme) | Paper, Night, and host-inherited research theme tokens |

The standalone TanStack Start app consumes these same workspaces. The [v0.1.0 release](https://github.com/aartisr/electro-physiology/releases/tag/v0.1.0) contains three compiled package archives with no raw datasets. A host can vendor the archives and pin their hashes; biodigital-cmr does so without importing this repository or calling this website. Package distribution and site deployment are independent. The [theme contract](docs/research-theme-system.md) explains how a host passes its selected theme.

## Public data and research limits

The deployed app serves a **4.3 MB, record-level** PTB-XL JSON snapshot containing pseudonymized patient IDs, age bands, sex, diagnostic classes, and selected automated measurements. It excludes raw waveforms, names, exact ages, dates, and reports. Pseudonymization alone does not prove zero re-identification risk; the published fields and provider terms still deserve review. Aggregate MUSIC results are bundled, while its person-level files and EMIDEC case files are selected locally in the browser rather than uploaded.

The next defensible steps are to resolve MUSIC event-time and censoring definitions, independently verify the EP solver, and obtain an authorized cohort with ECG, CMR, treatments, and dated outcomes for the **same people**. A prespecified analysis, independent evaluation, clinical and statistical review, and appropriate governance would be needed before a patient-specific claim. The [research plan](docs/next-steps-music-and-ep.md) gives completion criteria; the current repository has no accepted paper or clinical validation to claim.

## Attribution and license

Code is [Apache 2.0](LICENSE). Source data retain their own terms: [PTB-XL](https://physionet.org/content/ptb-xl/1.0.3/), [PTB-XL+](https://physionet.org/content/ptb-xl-plus/1.0.1/), [MUSIC](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/), and [EMIDEC](https://www.emidec.com/dataset). Cite the dataset versions and their original publications when using their data or derived results. The [source catalog](docs/research-data-source-catalog.md) records access and citation details.

## Author

[Aaarti Sri Ravikumar](https://ai-aarti.com)
