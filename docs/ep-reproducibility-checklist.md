# Publication reproducibility checklist

This checklist describes **this repository as verified on 2026-12-23**. The older biodigital-cmr research plan and manuscript are historical source material, not a submission packet. See [publication research program](publication-research-program.md) for study tracks and gates.

## Verified here

- [x] Independent TanStack app and reusable `@aartisr/ep-core` and `@aartisr/ep-react` packages build with Node 22.22; the lockfile now points to public npm.
- [x] `npm test`, `npm run typecheck`, and `NITRO_PRESET=vercel npm run build` pass locally.
- [x] `npm run benchmark:ep-emidec` processes all 100 locally available EMIDEC training masks. Per-case data stays Git-ignored. The current v3 summary records reachability-aware comparisons and intentionally differs from the retained historical v2 artifact.
- [x] `npm run benchmark:ep-ptbxl` processes the local PTB-XL/PTB-XL+ releases. Both releases passed their provider SHA-256 manifests. Aggregate results match the historical source artifact byte for byte.
- [x] `npm run research:snapshot` creates an attributed patient-record snapshot; `npm run research:diagnostic-baseline` creates a patient-separated exploratory annotation baseline with a documented selection flow, calibration table, and paired comparison against demographics.
- [x] The methods disclose negative/null results, analyst flexibility, single-source evaluation, and the absence of prognosis labels.

## Required before a software paper

- [ ] Independently reproduce from a fresh clone using public npm and locally authorized datasets; archive the exact command log, runtime versions, dataset hashes, and generated artifact hashes.
- [ ] Create a current repository-specific software paper, citation metadata, contributor guide, user tutorial, and versioned API documentation. The inherited manuscript still describes biodigital-cmr.
- [ ] Get an independent researcher to install and run the package and record issues and fixes.
- [ ] Check the intended journal's current repository-access, license, public-history, and review requirements. [JOSS currently requires openly browsable source and issue tracking and a public development history](https://joss.readthedocs.io/en/latest/submitting.html); a public dependency lockfile alone does not establish those requirements.

## Required before a mechanistic or clinical paper

- [ ] Freeze and timestamp a protocol before new confirmatory analyses. Existing PTB-XL fold 10 analyses are exploratory because study choices were refined after inspecting this dataset.
- [ ] Run independent solver verification against a reference such as [openCARP](https://opencarp.org/) and report quantitative errors, mesh convergence, and failure cases. The included runner/template alone is not validation.
- [ ] Obtain independent ECG/CMR-linked data if claiming a patient-specific EP mechanism. PTB-XL and EMIDEC patients cannot be joined.
- [ ] Obtain authorized longitudinal outcomes and an independent clinical cohort before any prognosis or clinical utility claim.
- [ ] Conduct domain review with an electrophysiologist, imaging physicist, and biostatistician; retain their critical findings and revisions.
- [ ] Report selection, missingness, uncertainty, calibration, subgroup errors, negative results, and all deviations from protocol. Use [STROBE](https://www.strobe-statement.org/) for observational reporting and [TRIPOD+AI](https://www.bmj.com/content/385/bmj-2023-078378) when reporting a diagnostic or prognostic prediction model.

The v0.1.0 package release and live Vercel deployment establish software distribution only. No journal acceptance, clinical validation, external solver agreement, or software DOI is claimed by this checklist.
