# Electrophysiology extraction progress

This log tracks implementation against [the extraction plan](electrophysiology-extraction-plan.md). It records observed work, verification, and remaining gates. The origin is `biodigital-cmr` commit `1f3154c`.

## 2026-12-22 — First implementation round

### Completed so far

- Copied the 11-file EP engine into `packages/core/src/ep` and the seven-file EP workbench into `packages/react/src/ep`. The source repository remains unchanged while parity is established.
- Added separate core and React npm workspaces, initial package entry points, build/typecheck commands, and a React CSS build. The standalone app and eventual BD-CMR consumer can import the same package APIs.
- Copied the NIfTI reader and AHA-17 projection into the core research entry point, so the research runner no longer imports BD-CMR source. Copied three EP command-line scripts, the small aggregate artifacts, openCARP template, and EP research documents. No raw EMIDEC or PTB-XL data was copied.
- Replaced the EP core tests' BD-CMR patient cohort dependency with synthetic structural patient inputs. The EMIDEC runner now accepts `EMIDEC_DIR` and `EP_ARTIFACT_DIR` instead of assuming a sibling checkout.
- Added a `/lab` route to the standalone TanStack app and kept the EP workbench import at the route boundary. Its research-only notice remains visible.
- Updated the reusable workbench's embed snippet to import core and React from their respective packages. Compact mode still displays a safety notice. The UI now describes historical PTB-XL results and the pending independent rerun accurately.
- Added a host-neutral cardiac-cycle telemetry function with structural output types and an injectable timestamp, plus the dual-channel micro-ECG function and a portable React `MicroECGCanvas` with structural props. BD-CMR still uses its original copies until package cutover.
- Preserved historical `bdcmr-ep-*` artifact schemas. New benchmark output defaults to ignored `artifacts/generated`, so copied historical summaries are not overwritten. Added provenance notices to copied EP documents and a historical-artifact README.
- Copied Apache-2.0 license into the repository and both package tarball allowlists. No raw EMIDEC or PTB-XL data was copied.

### Verification and next slices

- BD-CMR source baseline: its 14 EP engine/research tests pass with Bun. Extracted core: 16 engine/research tests pass with Bun, including portable telemetry and micro-ECG tests. Three package-boundary tests pass with Node. TypeScript 5.9.3 reports no errors for the core source and generated declarations. A bundled core smoke check produced a finite 193.6 ms activation time.
- Initial `npm install` could not complete because the configured package host did not resolve; the local Node was 22.6.0, below the TanStack Start requirement of 22.12. No lockfile, React package build, full app build, browser check, package tarball check, or Vercel preview had been verified at this point.
- The user-level npm configuration routed `@aartisr` to GitHub Packages, so a project `.npmrc` was added to override both the default and scoped registry. It contained no credentials. The project now uses public npm for both settings.
- Retried `npm install` with the initial project configuration, including outside the default sandbox. It produced no package output while DNS lookup failed, so the stalled command was stopped. No `node_modules` directory or lockfile was created at that point. Later install and build results are recorded below.
- Remaining work includes compiling and checking the React package/CSS in a registry-enabled environment, replacing BD-CMR's duplicate EP algorithms with a published immutable package, checking all dashboard and monitoring flows, running authorized real-data benchmarks, and reconciling copied research documents. No package has been published and BD-CMR has not been switched.

## 2026-12-22 — Local dataset transfer and cohort rerun

- Copied the complete 100-case EMIDEC training tree from the local BD-CMR checkout to ignored `data/emidec-dataset-1.0.1/`. All 301 file paths and SHA-256 hashes match the source copy.
- Started full official PhysioNet S3 syncs for PTB-XL 1.0.3 and PTB-XL+ 1.0.1 into separate ignored, versioned directories. The source releases are CC BY 4.0; EMIDEC remains subject to its own personal-registration and non-commercial research terms. No raw data is staged for Git or Vercel.
- Updated the PTB-XL runner to read the official versioned directory layout, while retaining support for its earlier flat CSV layout. Added dataset source, attribution, and layout documentation.
- Ran the EMIDEC benchmark from this repository with Bun: 100/100 cases, 40 with no-reflow. Its generated summary JSON and per-case CSV are byte-for-byte identical to the historical artifacts copied from BD-CMR.
- Ran the independent PTB-XL comparison against the official PTB-XL 1.0.3 and PTB-XL+ 1.0.1 metadata and feature CSVs. Its generated JSON is byte-for-byte identical to the historical artifact. It reports 9,036 normal records, 2,725 MI records without conduction disturbance, and 1,405 MI records with conduction disturbance.
- The full PTB-XL 1.0.3 transfer completed, and its official `SHA256SUMS.txt` verified 87,203/87,203 files with zero errors. PTB-XL+ waveform transfer remains in progress; the comparison uses the four required CSV files, which arrived before the remaining waveform files.
- Once package access was available, the initial install exposed a Vite/esbuild peer version mismatch and an unavailable Nitro prerelease. A subsequent attempt with `nitro-nightly@3.0.0` revealed its Vite 7 peer requirement; the final compatible dependency set is recorded below.

## 2026-12-23 — Dependency install and deployable build

- Resolved package tarball URL rewriting, Vite/esbuild peer alignment, and the TanStack Router core version split. Pinned official Nitro `3.0.261211-rc`, which supports the Vite 8 build, and set the Node requirement to 22.22. Installed Node 22.22 into a temporary local tool directory for verification.
- Completed `npm install` and generated `package-lock.json`. The lockfile was subsequently changed to public npm URLs for independent Vercel deployment.
- `npm run build` passes for both packages and the TanStack Start app. `npm run typecheck` passes. `npm test` passes all 16 core and three package-boundary tests. `npm pack --dry-run` shows only built code, CSS, declarations, README, and license in the two publishable packages.
- A clean `npm ci` using that initial lockfile passed. The EMIDEC and PTB-XL commands run under Node 22.22 via `npm run benchmark:*`; all three generated aggregate/per-case artifacts still match their historical copies byte for byte.
- The local Nitro server returned HTTP 200 for both `/` and `/lab`. `NITRO_PRESET=vercel npm run build` completed and emitted `.vercel/output/config.json`, static assets, and a Node 22 server function. A live Vercel deployment has not been performed.
- The full PTB-XL 1.0.3 download passed all 87,203 provider SHA-256 checks. The PTB-XL+ files are on disk; final sync and checksum verification are in progress.
- BD-CMR still consumes its original EP code. Package publication and consumer cutover remain future slices; the two repositories are independently buildable now, but duplicate EP code remains in BD-CMR until the cutover.

## 2026-12-23 — Dataset transfer complete

- EMIDEC training data is present locally with 301/301 paths and SHA-256 hashes matching the source checkout.
- The provider lists a separate 50-case contest test set that was not in the source checkout and is described as contest-only access. This transfer covers the complete available EMIDEC training set; the test set remains an access-dependent follow-up.
- PTB-XL 1.0.3 is present locally; the official manifest verified 87,203/87,203 files with zero errors.
- PTB-XL+ 1.0.1 is present locally; the official manifest verified 368,764/368,764 files with zero errors. The final broad S3 sync was stopped after all manifest-listed files were present so the checksum pass could complete without competing disk work.
- Both independent benchmarks run via the documented npm commands. The EMIDEC summary, EMIDEC per-case CSV, and PTB-XL comparison JSON match the historical copies byte for byte.
- The entire `data/` tree and `artifacts/generated/` remain ignored by Git. They are absent from both npm package previews and the 3.3 MB Vercel build output.

## 2026-12-23 — Patient-centered research slice

- Added a compact, attributed PTB-XL/PTB-XL+ snapshot generator and committed derived record data for a patient-centered app view. The snapshot contains selected de-identified record fields and no raw waveforms, exact dates or EMIDEC per-case files. It checks that each patient's ECGs occupy one evaluation fold.
- Replaced the app's default simulation landing page with a real ECG case explorer: search by ECG/patient ID, filter by diagnostic class and patient-separated evaluation fold, inspect automated 12SL/Uni-G measurements, see quality flags, and browse repeated ECGs from one patient. Simulation remains an explicit option.
- Ran an exploratory, first-eligible-ECG-per-patient comparison with quality and pacemaker exclusions: 6,638 NORM-only patients median 90 ms QRS versus 1,690 MI/no-CD patients median 94 ms; unadjusted difference +4 ms, patient-level bootstrap 95% percentile interval 2–4 ms (400 resamples, fixed seed). The UI and [methods document](patient-centered-research.md) state the observational and non-prognostic limits.
- Added a browser-only EMIDEC CSV import so researchers can inspect the 100 modeled MRI cases locally without packaging their registered per-case data. Observed segmentation and simulated EP measures are explicitly distinguished.
- The Vercel preset build passes with both new routes and the attributed static snapshot. TypeScript checks pass, along with 16 core tests and five contract/snapshot tests. The built preview returned HTTP 200 for `/`, `/emidec`, `/research/ptbxl-summary.json`, and `/research/ptbxl-records.json`. Browser UI inspection was unavailable in this environment, so visual interaction remains to be checked in a browser-capable environment.
- A fold sensitivity check found the aggregate +4 ms QRS difference is +4 ms in training folds, +2 ms in validation fold 9, and 0 ms in test fold 10. The default view now displays that instability alongside the aggregate result instead of presenting it as a validated predictor.
- Added an optional local WFDB reader to the ECG case view. It checks the selected record's 12-lead, 100 Hz header and signed 16-bit interleaved data, then plots an observed lead without uploading raw files or committing them to the app. Synthetic decoder tests cover the format and wrong/truncated file rejection.
- Final verification after the waveform slice: the reader decoded an official local PTB-XL record with 12 leads and 1,000 samples; all 23 tests pass; typecheck passes from the package-build step; and a fresh `NITRO_PRESET=vercel npm run build` succeeds.
- Added a reproducible six-feature MI-versus-NORM annotation baseline with one ECG per patient, training on folds 1–8, threshold selection on fold 9, and evaluation on patient-disjoint fold 10. Fold 10 AUC is 0.795 (patient-bootstrap 95% interval 0.761–0.829), Brier 0.134, sensitivity 0.683, specificity 0.700, and precision 0.390. QRS alone AUC is 0.503, ECG-only 0.676, demographics-only 0.761. The UI shows these ablations and only presents per-case model scores for fold 10 patients; it explicitly disclaims prognosis.
- Final state: all 24 tests and the full typecheck pass. The Vercel preset build passes. Its local preview returned HTTP 200 for `/`, `/emidec`, the PTB-XL records snapshot, and the diagnostic baseline artifact. The home HTML contains the model metrics and limitations. Browser visual interaction still requires a browser-capable environment.

## 2026-12-23 — Research honesty audit

- Audited the diagnostic model against its code and source split. Fold 10 is patient-disjoint, but earlier exploratory inspection of fold 10 influenced study choices. The UI and methods now explicitly call it exploratory internal evaluation rather than an untouched held-out validation.
- Added a paired, patient-level bootstrap of the fold 10 AUC difference between the full six-feature model and the age-band/sex baseline. The difference is +0.034 AUC with a 400-resample 95% percentile interval of 0.008–0.059. This is a small, dataset-specific incremental result and does not establish clinical utility.
- Audited calibration. The lowest score quintile has mean score 0.045 versus annotated fraction 0.018, while the highest has 0.468 versus 0.545. Case output now uses a unitless, explicitly uncalibrated score rather than a percentage that could be read as an individual probability.
- Added an evidence/claim matrix and explicit next requirements for independent validation and longitudinal prognosis to the [methods document](patient-centered-research.md). The research interface still distinguishes observed waveform, automated measurements, annotations, and simulated outputs.
- Verification after the audit: all 24 tests pass, the full TypeScript check passes, and `NITRO_PRESET=vercel npm run build` emits a Vercel Node 22 function and static assets. No new dependencies were installed during that slice. A live Vercel deployment and external clinical validation have not occurred.

## 2026-12-23 — Publication readiness slice

- Added a machine-readable diagnostic selection flow from 21,799 source ECGs through quality/pacemaker filtering, first ECG per patient, binary annotation selection, predictor completeness, and fold-specific case/class counts. The final cohort is 8,271 patients; all 57 predictor exclusions arise from unavailable age band. A contract test checks the flow against the published case snapshot and model artifact.
- Replaced the inherited reproduction checklist, which had asserted source-repository paths and test totals, with a checklist of current verification and publication gates. Marked the inherited research plan, progress report, and manuscript as archived source documents so they cannot be mistaken for current submission claims.
- Added [publication-research-program.md](publication-research-program.md): three separate paper tracks, a specific mechanistic study question, an ECG observational protocol candidate, independent-verification requirements, dataset-license boundaries, venue fit, and next implementation slices. No journal or clinical-readiness claim is made.
- Verified this slice with all 24 tests passing, `npm run typecheck` passing, and a fresh `NITRO_PRESET=vercel npm run build` succeeding. No dependency install or public registry access was used.

## 2026-12-23 — High-impact hypothesis and reachability audit

- Added four falsifiable research bets to the active [publication research program](publication-research-program.md): topology-conditioned no-reflow effects, reachability-aware paired activation, identifiability-aware abstention, and response to held-out interventions. The latter two remain designs requiring linked patient data; no novelty or clinical claim is asserted.
- Replaced the paired common-healthy activation comparison with a reusable core comparator that only times cells reached in both arms and separately counts cells that lose or gain reachability. Two focused tests catch the former false-improvement failure mode and no-joint-capture case.
- Reran all 100 EMIDEC masks as `ep-emidec-benchmark/v3`. The corrected aggregate reports 40 no-reflow cases, including 6 with remote and 9 with rim loss of healthy-cell reachability; timing differences are undefined for 1 remote and 3 rim cases with no jointly reached reference cells. Twelve rim-pacing cases have at least one earlier jointly reached cell, an unresolved mechanistic/numerical finding that blocks a simple insulation-only causal interpretation.
- Kept the prior v2 aggregate as historical provenance and added a separate v3 aggregate under `docs/artifacts/`. Removed the old per-case EMIDEC CSV from that public-facing folder; regenerated case-level output stays in ignored `artifacts/generated/`.
- Updated the local MRI case viewer to keep undefined comparisons distinct from `0 ms` and show lost healthy-cell reachability for v3 files; older CSVs remain readable. Verification: all 28 tests and TypeScript checks pass. The Vercel build was rerun after the UI change.

## 2026-12-23 — External dataset research scan

- Added [dataset-expansion-opportunities.md](dataset-expansion-opportunities.md) with source-linked access, license, modality, outcome, overlap, size and validity notes for MUSIC, MIMIC-IV-ECG, PhysioNet/CinC 2021, LUDB, MyoPS++, and UK Biobank.
- Prioritized a metadata-only feasibility audit of the open MUSIC longitudinal heart-failure cohort before any large waveform download. It is the first candidate here with ECG and prospective sudden cardiac death outcomes in the same people; it has no CMR and only 94 reported SCD events. The PhysioNet/CinC 2021 collection includes PTB-XL, so its PTB records cannot count as external validation.
- No new datasets or dependencies were downloaded. Raw-data isolation remained in place.

## 2026-12-23 — Consolidated source documentation

- Added [research-data-source-catalog.md](research-data-source-catalog.md) as a single cited index of all current and previously recommended sources: EMIDEC, PTB-XL, PTB-XL+, MUSIC, LUDB, PhysioNet/CinC 2021, MIMIC-IV-ECG, credentialed MIMIC-IV clinical, MyoPS++, and UK Biobank.
- Recorded access and license distinctions, provider version/DOI, modality and outcome availability, local status, scale, cohort overlap, feasible research question, and reasons a stronger claim would fail. Cross-linked the local dataset and expansion documents.
- Documentation only; no new download, dependency installation, or deployment.

## 2026-12-23 — Small-data pilot and metadata feasibility

- Downloaded only MUSIC 1.0.1 `subject-info.csv` (~301 KB) and its two small codebook files from the official open PhysioNet release into Git-ignored `data/music/1.0.1/`. No 90 GB waveform download, restricted MIMIC data, or new npm dependency.
- Added a standard-library aggregate audit (`npm run research:music-audit`) with source SHA-256 and no person-level publication. The metadata contain 992 people, 94 SCD cause codes, 111 pump-failure death codes, 20 transplant exits and 11 lost-to-follow-up exits. A strict baseline rule retains 684 patients; event-time/censoring semantics still require review before modeling.
- Added `npm run research:pilot`, a deterministic, outcome-blind, ignored manifest with 10 EMIDEC, 10 PTB-XL and 10 MUSIC illustrative cases, plus a ten-case EMIDEC CSV for the existing browser-only viewer. EMIDEC uses 3 normal/3 infarct-only/4 no-reflow; PTB-XL uses five NORM/five MI with sex strata. MUSIC follow-up codes are attached only after selection for local illustration. No results from the 30 unrelated people are interpreted as a linked multimodal cohort.
- Wrote [ten-patient-pilot-and-paper.md](ten-patient-pilot-and-paper.md), with minimal-download commands, selection rules, demo steps, paper types and evidence gates. Updated the data catalog and README to reflect the small MUSIC metadata acquisition.
- Verified both new npm commands run without a dependency install. The manifest and EMIDEC demo CSV are byte-for-byte stable across repeated runs; each contains exactly ten cases per specified cohort/stratum. All local document links resolve, and `data/` plus `artifacts/generated/` remain Git-ignored. No clinical model was trained or evaluated on the ten-case pilot.

## 2026-12-23 — Medical publication impact roadmap

- Added [high-impact-medical-publication-roadmap.md](high-impact-medical-publication-roadmap.md) with a patient-important proposed question and four evidence phases: numerical verification, authorized same-patient clinical cohort, independent external validation, and prospective clinical impact. It identifies current data gaps, primary endpoint/comparator decisions, clinical and statistical collaborators, governance, and publication trust practices.
- The roadmap keeps a near-term computational methods paper distinct from a future clinical claim. No new clinical data, validated prognosis, journal submission or deployment is asserted.

## 2026-12-23 — MUSIC outcome research view and next steps

- Upgraded the MUSIC metadata audit to `music-metadata-feasibility/v2`. It checks unique IDs, required fields, permitted outcome/exit codes and row-level cause/exit consistency. The 992 records reconcile to 94 sudden cardiac, 111 pump-failure and 61 non-cardiac deaths; the 726 no-death cause codes include 20 transplants and 11 losses to follow-up. One masked `>89` age is unavailable for numeric analysis; strict baseline completeness is 684.
- Added `/music` with attributed aggregate outcomes and explicitly post-hoc QRS/LVEF count strata. Local browser import of the ignored ten-case manifest shows observed baseline fields and recorded follow-up status without publishing person-level records or uploading them to the server. The route does not display individual risk probabilities or imply a validated prognostic model.
- Added a strict pilot-manifest parser and tests for outcome labels and inconsistent code rejection, plus an aggregate artifact contract test. The real local ten-case MUSIC manifest passes parser validation.
- Wrote [next-steps-music-and-ep.md](next-steps-music-and-ep.md), prioritizing independent review of MUSIC event-time and censoring fields before modeling. The metadata follow-up median is 1,805 days, which does not directly match the provider's stated 44-month median; this discrepancy remains unresolved. The plan separates full-cohort MUSIC analysis, waveform methods, linked CMR/ECG outcomes, independent validation, BD-CMR consumption, and Vercel deployment gates.
- Verification: all 31 automated tests and TypeScript checks passed; the Vercel preset production build passed and its local preview served `/music` with HTTP 200 and the cohort headline. All local documentation links resolve, and the MUSIC source and pilot manifest remain Git-ignored. No new npm dependencies were installed during that slice. A live Vercel deployment, waveform analysis, survival model, external validation and BD-CMR consumer cutover had not occurred at that point.

## 2026-12-23 — MUSIC measurement explanations

- Added plain-language QRS and LVEF explanations next to the exploratory MUSIC table. Help buttons show fuller popups on hover, keyboard focus and click; the definitions remain visible in cards for touch and readers who do not use popups. Table headers link to the definitions.
- TypeScript checks and the Vercel preset production build passed after the change. No dependency installation was needed.

## 2026-12-23 — Guided evidence journey

- Added `/journey`, an interactive four-chapter path through PTB-XL ECG recordings, MUSIC follow-up outcomes, EMIDEC MRI masks and the next linked-clinical-study question. It uses versioned aggregate artifacts and highlights that there are zero verified cross-dataset patient links. Each chapter provides a useful observation, its inference limit and a direct route to inspect the relevant research view.
- Added a prominent journey entry from the ECG home hero and navigation from the research pages and simulation lab. The page includes keyboard-accessible chapter controls, reduced-motion handling and responsive layouts. Documented the experience and release checks in [research-user-journey.md](research-user-journey.md).
- The journey is a research explanation, not a reconstructed patient timeline or prognosis. No raw patient data or new dependency was added.
- Verification: all 31 automated tests and TypeScript checks passed; the Vercel preset build passed; a local production preview returned HTTP 200 for `/journey` with the expected cohort counts and MUSIC link. All local documentation links resolve. Browser visual, touch and screen-reader review remain to be done.

## 2026-12-23 — Journey usability simplification

- Removed the four-number evidence ribbon and abstract chapter graphics so each step presents one source, one finding and one explicit limit. Shortened the opening and chapter copy, made **Continue** the primary action, and kept source exploration as a secondary link.
- Reduced journey header choices, hid the conceptual diagram on narrow screens, and moved keyboard focus to the new chapter heading after a step change. Updated the [journey design document](research-user-journey.md) to reflect the simpler path.
- Browser automation was unavailable in the current environment; visual, touch and screen-reader checks remain open release tasks.
- Verification after the simplification: all 31 automated tests, TypeScript checks and the Vercel preset production build passed. No dependency install or raw-data change occurred.

## 2026-12-23 — Shared research theme system

- Reviewed five research/data sites and translated their patterns into [research-theme-system.md](research-theme-system.md): Our World in Data, PhysioNet, ClinicalTrials.gov, EMBL-EBI BioStudies and Nature Portfolio. The comparison is an editorial selection, not a ranked usability study.
- Added dependency-free `@aartisr/research-theme` with semantic Paper and Night palettes and a host-inherited mode. The research pages consume the same tokens, and the standalone app has a persistent header toggle. The EP React workspace scopes Tailwind palette overrides to `.ep-workspace` and accepts an optional `theme` prop so a future host can pass its selected theme. Real-time waveform and 3D canvases retain a dark instrument surface in either mode.
- Added a contract test for the primary text/action color pairs at ≥4.5:1. The workspace package and lockfile were updated and later moved to public npm URLs. BD-CMR subsequently completed the package consumer cutover.
- Verification: 33 tests, full TypeScript checks, and the Vercel preset build pass. The local production preview returned HTTP 200 for `/journey`, `/music`, `/lab`, and `/theme-init.js`; the theme package dry-run includes compiled JS, declarations, CSS, README and the full license. Core paper/night text pairs pass the 4.5:1 contract. Browser visual and real-host theme switching have not yet been observed.

## 2026-12-23 — Journey evidence detours

- Reworked the journey's source links to carry the active chapter in the URL. The ECG, MUSIC, EMIDEC and simulation destinations now show a compact, sticky evidence trail only when opened from the story. It identifies the current step, keeps the four-stage path visible, returns to the same chapter, and continues to the next story chapter. Direct visits remain uncluttered; mismatched query values cannot create a false trail.
- Story chapter changes now update the URL without adding a history entry or resetting scroll. The detour and story URLs can be refreshed and shared. Documented the five-site interaction comparison, rationale and acceptance checks in [journey-continuity-design.md](journey-continuity-design.md).
- Verification: 35 automated tests and full TypeScript checks pass. The Vercel preset build passes. Local production HTTP checks confirmed all four detour routes, the next-chapter link, context-preserving main navigation, direct-visit behavior, and an invalid-stage fallback. Manual visual, touch and screen-reader review remain to be done.

## 2026-12-23 — Electrophysiology research narrative

- Reframed `/journey` around a single scientific question: whether electrical timing, a tissue-based mechanism and observed later events can be studied together. Reordered the path to ECG measurement → MRI-based mechanism test → MUSIC ECG and follow-up → linked study design. Each step now says why it matters to electrophysiology, what is observed or simulated, and what the source cannot establish.
- Replaced the circular dataset illustration with an evidence map that labels each source and states that the cohorts contain different patients. The conclusion presents a near-term MUSIC association study, conditional on endpoint and follow-up audit, and a later linked ECG/MRI/outcomes study requiring model validation and independent testing.
- Updated detour prompts, navigation order, journey documentation and the route-order test. No patient records were combined and no new dependency was installed.
- Verification: all 35 automated tests and TypeScript checks pass. Both the standard production build and the Vercel preset build complete. Manual visual, touch and screen-reader review remains open.

## 2026-12-23 — Same-person case-study path

- Confirmed there is no verified identity link across PTB-XL, EMIDEC and MUSIC. Reused the local outcome-blind ten-subject MUSIC pilot, where ECG/clinical measurements and follow-up belong to the same source subject, and rebuilt its detail view as a chronological case study with source and inference boundaries.
- The journey's MUSIC step and conclusion now link to the case-study section. Person-level files remain Git-ignored and browser-local; the deployed app does not bundle them. Documented the current case and requirements for a future authorized linked ECG/MRI/outcomes cohort in [same-patient-case-study.md](same-patient-case-study.md).
- Verification: all 35 automated tests, TypeScript checks and the Vercel preset build pass. The actual local pilot manifest parses as ten distinct MUSIC subjects, including one recorded SCD code. Browser visual, touch and screen-reader review remains open.

## 2026-12-23 — Guided simulation page

- Reworked `/lab` to state its experiment and evidence boundary before the 3D surface, with a direct link to observed MUSIC cases. The standalone workspace now starts with an even-tissue authored reference, plain-language tissue choices, one primary early-beat action, pause/reset controls and a compact model-result explanation.
- Moved detailed layers, detector, pacing settings, virtual signals, intervention sandbox and methods behind a “Show research controls” switch. Embedded compact or host-provided workspaces retain detailed mode. Clarified that the 3D model is not a patient result and that different presets are not matched patient comparisons. See [simulation-ux.md](simulation-ux.md).
- The guided result now pairs last modeled arrival time with the percentage of conducting cells reached and warns when lost reach could make timing look shorter. The virtual signal strip mounts only in detailed mode.
- Replaced the advanced detector's “confidence” badge with “Model heuristic” so its internal band is not mistaken for calibrated clinical confidence.
- Verification: all 35 automated tests and TypeScript checks pass; the Vercel preset build passes. A local Vercel preview returned HTTP 200 for `/lab?journey=next` with the new explanation, boundary and MUSIC case link. Manual visual, touch and screen-reader review remains open.

## 2026-12-23 — Independent BD-CMR consumer cutover

- Built the EP core, React workspace and research theme packages from commit `9b4467170a01059f0576617c69dedb9862030b68`. BD-CMR now pins the three compiled package tarballs in its own `vendor/` directory, with a source commit and SHA-256 manifest. No package registry publication or sibling checkout is required.
- Replaced BD-CMR's copied EP engine and UI with package imports, retained thin compatibility exports, and kept its patient mapping and simulation notice in the host. The monitoring ECG canvas also comes from the React package. Removed duplicate EP research CLI scripts and archived research copies from BD-CMR; this repository remains their canonical home.
- At this cutover, BD-CMR pinned EP tarballs independently and verified their hashes. BD-CMR's deployment settings belong to its own repository; they do not affect this standalone app. A live Vercel install of this app has not been observed.
- BD-CMR verification: tarball hashes, TypeScript/lint, 147 automated tests, clean npm install and production Vite build passed. Browser visual, keyboard and WebGL fallback checks remain open. See BD-CMR `docs/electrophysiology-consumer.md` for the consumer contract and upgrade steps.

## 2026-12-23 — Public npm Vercel preparation

- Changed this standalone repository's `.npmrc` to public npm and switched all 204 third-party lockfile tarball URLs to `registry.npmjs.org`. The three first-party packages remain local npm workspaces. Removed obsolete restricted-install instructions and host references from current documentation and scripts.
- Added a `prebuild` check that verifies the public lockfile host and local workspace links. The check passed, as did the full test suite, typecheck and `NITRO_PRESET=vercel npm run build`; the latter generated the Vercel Node 22 function and static assets.
- Public npm DNS lookup still fails on this machine, including outside the default sandbox. A clean public-network `npm ci` and a live Vercel deployment have not been verified. The deployment [guide](vercel-deployment.md) records the release steps and the record-level PTB-XL artifact that ships with the site.

## 2026-12-23 — Vercel install feedback

- Vercel cloned commit `3e7a952` and installed 148 packages successfully, then stopped in `prebuild` because the registry check expected the runtime `.npmrc` to match the committed file exactly. This was a false failure after installation, not a package resolution failure.
- The prebuild check now verifies all HTTPS lockfile URLs and the three local workspace links without reading `.npmrc`. The checked-in file still selects public npm.
- Commit `b072018` passed Vercel deployment. The public site returned HTTP 200 for `/`, `/journey`, `/music`, `/emidec`, `/lab`, and the PTB-XL records artifact. This confirms server delivery of those routes, not browser interaction, accessibility, or clinical validity.

## 2026-12-23 — Tagged package release

- Created the `v0.1.0` tag at `31eed1d01f9ca1fdf112b28fecab525241d57d05` and attached the compiled core, React and research-theme npm archives to a GitHub release. Repacking that source produced byte-identical archives to those already vendored in BD-CMR; downloading the release assets confirmed the same three SHA-256 hashes.
- BD-CMR now records `v0.1.0` and the tag commit in its vendor manifest, with no upstream Git URL in its package declarations or vendor metadata. Its release-integrity check, TypeScript check and 147 automated tests pass. No source import, Git dependency, registry publication or website runtime dependency is involved.

## 2026-12-23 — Evidence-first repository README

- Replaced the scaffold-oriented README with a research entry point: each public route now has an explicit source and inference boundary, and every quantitative result links to its committed artifact and methods.
- The README names the exploratory nature of the PTB-XL annotation baseline, the null fold-10 QRS comparison, MUSIC outcome-code and event-time limits, EMIDEC model-only status, and the absence of any verified cross-dataset patient link. It separates reproducible software checks from independent scientific validation and describes exactly which record-level data are public.
- Updated linked checklist and next-step wording that still described the release or deployment as pending, or the deployed site as aggregate-only.
