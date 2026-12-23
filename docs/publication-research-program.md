# Publication research program

**Status, 2026-12-23:** research platform and exploratory analyses, not a submission-ready clinical study. This document is the current plan for `electro-physiology`. The inherited biodigital-cmr research documents are archived context; their paths, test totals, and manuscript claims do not automatically apply here.

For the evidence and collaborator requirements of a top medical-journal clinical study, see the [high-impact medical publication roadmap](high-impact-medical-publication-roadmap.md). For a small, executable illustration, see the [ten-patient pilot](ten-patient-pilot-and-paper.md).

## Scientific position

This repository combines reusable electrophysiology simulation software with two **unlinked** research datasets. EMIDEC provides real cardiac MRI segmentations for 100 locally available training cases; model activation and vulnerability outputs computed on those masks are simulations, not observed patient EP measurements. PTB-XL/PTB-XL+ provide real ECGs, diagnostic annotations, and automated measurements for 21,799 recordings from 18,869 pseudonymized patients. There is no patient-level MRI–ECG join and no linked future arrhythmia, ablation, mortality, or treatment-response outcome in the current pipeline. [EMIDEC terms](https://www.emidec.com/dataset) limit its use to registered, non-commercial research; raw data remain ignored locally. [PTB-XL](https://physionet.org/content/ptb-xl/1.0.3/) and [PTB-XL+](https://physionet.org/content/ptb-xl-plus/1.0.1/) supply the ECG source and automated feature provenance.

A strong paper must ask a question whose answer could be negative, specify its comparison and uncertainty, and use independent evidence to test any generalization claim. Visual sophistication and model complexity alone do not establish scientific value.

## Three distinct publication tracks

| Track | Defensible question | Current evidence | Main gate |
| --- | --- | --- | --- |
| Research software | Can an independent investigator reproduce a portable EP simulation and cohort-analysis workflow with documented inputs, outputs, tests, and failure modes? | Independent packages, locked build, real-data runners, reproducible artifacts | Independent user reproduction, documentation, open development history and venue fit |
| Computational methods | How do spatial resolution, pacing site, fiber anisotropy, and conduction assumptions change modeled post-infarct activation on real EMIDEC masks? | 100-mask paired benchmark and sensitivity experiments, including null results | Reference-solver verification, larger/stable uncertainty analyses, domain review |
| ECG observational methods | How do automated QRS measurements and same-ECG diagnostic-label models behave across patient-level splits and relevant subgroups? | PTB-XL+ comparison, selection flow, internal annotation baseline | Frozen protocol and independent dataset; avoid prognosis language |

A **clinical prognosis** track is not currently executable. It requires authorized, linked baseline data and longitudinal outcomes for the same patients, a defined prediction time and horizon, censoring rules, independent validation, calibration, and clinical utility assessment. Do not join unrelated EMIDEC and PTB-XL patients or treat simulation output as an observed outcome.

[External dataset options](dataset-expansion-opportunities.md) identify an openly accessible longitudinal ECG/outcome cohort (MUSIC) as a focused next feasibility study, alongside independent signal and MRI-domain validation sources. None has been added to the repository yet.

## High-impact innovation bets, with falsification paths

These are proposed research contributions, **not discoveries or claims of priority**. Cardiac digital twins, scar simulation, and patient-specific modeling already exist in platforms such as [openCARP](https://opencarp.org/getting-started). A claim of novelty needs a formal prior-art review and independent replication.

| Bet | Decisive question | What would falsify or limit it | Current status |
| --- | --- | --- | --- |
| **Topology-conditioned no-reflow effect** | Does no-reflow insulation alter activation only when it disconnects a surviving channel or a pacing-dependent path, rather than consistently raising a global timing statistic? | Effects disappear under independent solver, more complete geometry, or measured mapping; most cases show no effect. | EMIDEC contour experiment is exploratory. In v3, 2/40 no-reflow cases have positive rim-pacing timing differences; 3/40 have no jointly reached reference cells, so their timing difference is undefined. |
| **Reachability-aware counterfactual EP** | Can paired maps distinguish delayed propagation from loss of capture on the *same* healthy tissue, preventing false conclusions when late activated cells disappear? | The corrected metric changes no conclusions, or disagreements are numerical artifacts. | A reusable paired-activation comparator and v3 benchmark count jointly reached, lost, gained, and unexpectedly earlier cells. Lost reachability occurs in 6 remote-pacing and 9 rim-pacing cases; 12 rim-pacing cases contain earlier jointly reached cells. These require model/solver investigation. |
| **Identifiability and calibrated abstention** | When different plausible tissue/conduction parameter sets fit the same observed signals, can the system detect that ambiguity and decline a patient-specific conclusion? | Predictions remain unstable even with richer measurements, or an abstention rule fails in external prospective tests. | Research design only. Requires linked MRI, ECG/EGM, and independent pacing/outcome data for the *same* patients. |
| **Intervention-invariant mechanism test** | Does a candidate mechanism predict what changes after a controlled perturbation, such as pacing from a new site or a measured intervention, rather than only fitting baseline anatomy? | Prospective held-out perturbation responses disagree with the model. | Research design only. EMIDEC and PTB-XL do not contain the required matched intervention measurements. |

The [published discussion of cardiac digital twins](https://pmc.ncbi.nlm.nih.gov/articles/PMC11649999/) emphasizes the problem of under-constrained calibration and the need to validate responses to conditions outside model fitting. These bets are framed to meet that standard rather than to produce a visually convincing fit alone.

## Priority study: assumption sensitivity on real MRI geometry

**Working question.** When the same EMIDEC segmentation is projected by coarse AHA-17 pooling versus contour-resolved unwrapping, how much do no-reflow insulation, pacing site, and uncertain conduction parameters alter modeled activation timing? The primary estimand should be a **paired difference on common excitable tissue** under identical anatomy and parameter draws, so deleting slow cells cannot create a misleading lower maximum activation time. Report all 100 cases, the 40 with no-reflow, failures, zero and negative differences, and distributions rather than only extremes.

**Confirmatory protocol to freeze before new data or solver runs:**

1. Define the exact masks, exclusions, resolution, pacing sites, parameter ranges, primary metric, reference cells, and sign convention. Identify one primary comparison and treat the rest as exploratory.
2. Freeze source commit, dataset manifests and SHA-256s, software/runtime versions, deterministic seeds, and artifact schema. Record any deviation in a dated log.
3. Verify the numerical solver on analytic/simple cable and slab cases, then run an independent reference implementation such as [openCARP](https://opencarp.org/) on matched geometries. Compare activation maps, propagation speed, block behavior, and mesh-convergence curves, including failures.
4. Repeat sensitivity analysis with enough draws to assess estimator stability across seeds. Bootstrap or otherwise quantify case-level uncertainty; do not call parameter-sweep percentiles patient-outcome confidence intervals.
5. Obtain electrophysiology and CMR-physics review of anatomy mapping, no-reflow conductivity assumption, and physiologic plausibility. Preserve critiques and negative findings in the final paper.

The existing 100-case results are **exploratory** because the analytical choices and manuscript narrative evolved while studying this cohort. A later confirmatory claim needs independent masks or a protocol frozen before new outcomes are inspected.

## ECG study protocol candidate

The current six-feature model predicts an MI-versus-NORM **annotation on the same ECG**, with one selected ECG per patient. Its fold 10 AUC is 0.795, but age band and sex alone reach 0.761; the incremental AUC is 0.034 (paired 95% bootstrap interval 0.008–0.059). Calibration is uneven. The fold is patient-disjoint, yet the study design was refined after inspecting this dataset, so it is an exploratory internal result. The separate QRS median difference is +4 ms overall and 0 ms in fold 10. [Detailed methods and claim boundaries](patient-centered-research.md) are authoritative for these numbers.

A stronger observational paper should predefine the patient selection and missing-data strategy, distinguish annotations from adjudicated disease, compare both 12SL and Uni-G, quantify algorithm disagreement, and examine age/sex and site or acquisition subgroups with denominators and uncertainty. It needs an independent source for validation and clinically meaningful comparison. Report using [STROBE](https://www.strobe-statement.org/); if presenting a prediction model, also use [TRIPOD+AI](https://www.bmj.com/content/385/bmj-2023-078378) and assess bias with [PROBAST+AI](https://www.bmj.com/content/388/bmj-2024-082505).

## Reproducible release package

The release artifact should include the protocol, versioned code, corporate-only dependency install instructions, input manifest and hashes, executable commands, frozen aggregate and per-case output schemas, deterministic seeds, a data dictionary, a complete selection flow, negative cases, tests, environment capture, and a limitations table. Raw EMIDEC files and PTB-XL waveforms stay out of Git and Vercel. Dataset access instructions must respect each provider's terms. No generated case-level artifact may be called de-identified merely because the original patient IDs are pseudonyms; publish only fields and aggregates necessary for the stated analysis.

## Venue fit and decision gates

A research-software article is the most plausible first paper **after** independent reproduction and open-source readiness. [JOSS submission rules](https://joss.readthedocs.io/en/latest/submitting.html) currently require public source and issue access, a clear research application, documentation/tests, and sustained public development history; a private repository with a corporate-only registry cannot be submitted there today. A computational EP paper requires independent numerical verification and substantive domain review. [Computing in Cardiology](https://www.cinc.org/authkit/submit-abstract.shtml) asks that abstracts contain completed results, so the external comparison should run before an abstract claims it. A clinical journal claim requires a linked independent clinical cohort and outcomes, not available here.

**Do not claim:** Nobel-caliber discovery, patient-specific risk, clinical decision support, validated ablation targeting, measured EMIDEC EP signals, or external validation from comparing unrelated MRI and ECG cohorts. A rigorous negative result or software methods paper can be valuable without those claims.

## Next implementation slices

1. Finish the patient selection and missingness report in the generated PTB-XL artifact; audit source hashes and cohort counts in CI or an offline reproduction job.
2. Add a versioned machine-readable protocol and immutable run manifest for each benchmark, with deviation records when methods change.
3. Run the included openCARP comparison on a compatible host and publish quantitative results, including disagreement and runtime/resource costs.
4. Expand EMIDEC uncertainty draws and mesh sensitivity; inspect every case with implausible or negative paired effects.
5. Recruit independent domain reviewers and a second reproducing investigator; incorporate their findings before manuscript submission.
6. Acquire an authorized independent ECG/CMR cohort if pursuing clinical interpretation, and longitudinal outcomes if pursuing prognosis.
