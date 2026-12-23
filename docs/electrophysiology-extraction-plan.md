# Electrophysiology extraction and independent release plan

**Status:** In progress. The baseline review used the repository state inspected on 2026-12-22; implementation details and completed gates are tracked in [implementation progress](implementation-progress.md).

**Source:** `biodigital-cmr` at `1f3154c` (`Decouple EP modules for extraction...`).

**Destination:** the standalone TanStack Start repository `electro-physiology`.
**Goal:** make electro-physiology the sole owner of EP research algorithms, portable EP UI, benchmarks, validation materials, and their releases. BD-CMR should consume a versioned package and retain its present EP mapping and monitoring experience.

## 1. Findings from the code review

### Existing extraction boundary

| Area in BD-CMR | Observed state | Migration consequence |
| --- | --- | --- |
| `src/services/ep/` | 11 TypeScript files, about 3,400 lines. `epInputPorts.ts` defines structural patient, AHA-17, and mask inputs. All imports stay inside that directory. | This is the starting point for a framework-free EP core package. Move the files as a unit and preserve numerical behavior before renaming contracts. |
| `src/components/ep/` | Seven files, about 2,100 lines. Imports React, `lucide-react`, `three`, and the EP core; it does not import BD-CMR UI components. | This can become a React package, but its Tailwind utility classes, copy, and browser/WebGL behavior need independent styling and tests. |
| `src/features/dashboard/workspaceRegistry.tsx` | Lazily loads `EpLabWorkspace` for `EP_MAPPING` and passes `patient`, pacing state, and `SimulationBoundaryNotice`. | Replace only this lazy import with the published React package. Keep the workspace ID, navigation, persona permissions, and host notice adapter in BD-CMR. |
| `src/index.ts` | Re-exports the EP engine and three EP React components through the BD-CMR public barrel. | Decide whether to retain deprecated forwarding exports for one compatibility release; new consumers should import EP packages directly. |
| `tests/architectureContracts.test.tsx` | Checks that the EP directories do not import unrelated host files. | Useful starting check, but it does not test packaging, CSS, generated declarations, or downstream installation. Replace it with package and consumer checks. |

The current workbench already exposes useful ports: `EpLabWorkspaceProps` accepts a structural patient input, optional substrate, optional pacing state, optional notice slot, and compact mode. This is a good integration seam. The workbench itself still embeds BD-CMR language: an import snippet from `biodigital-cmr`, `bdcmr-ep-*` download names, and static text asserting external validation is pending. Those statements must be reviewed against the current benchmark artifacts when ownership changes.

### EP code outside the extracted directories

| Source | Current consumer or role | Planned owner |
| --- | --- | --- |
| `src/services/telemetry/electrophysiologySim.ts` | Pure cardiac-cycle/Lead II ECG generator used by `src/services/qsre/qsreKernel.ts`; returns BD-CMR types. | Move the algorithm and structural output types into EP core; BD-CMR keeps a small compatibility adapter for QSRE. |
| `src/services/telemetryStreamService.ts` | App-wide simulated patient state, dosing, pacing, alert packet flow, and a second inline micro-ECG generator. | Keep the state manager in BD-CMR. Extract its waveform calculation into a pure EP function or explicitly document why the two models differ; eliminate duplicate EP formulas from the host. |
| `src/components/MicroECGCanvas.tsx` | Monitoring workspace, coupled to BD-CMR cellular/pacing types. | Move a reusable waveform canvas to EP React with host-neutral props; keep a BD-CMR adapter to preserve the current monitoring layout. |
| `src/components/dashboard/LiveECGMonitor.tsx`, `ElectrophysiologyPanel.tsx` | Public exports; the former is used in the plug-and-play guide. | Audit their actual support status, then move reusable presentation to EP React or retain documented BD-CMR adapters. Do not silently drop exports. |
| `src/components/qsre/HighResolutionECGWaveformCanvas.tsx` | Used in QSRE workspace and response visualizer. | Extract only its reusable signal rendering primitive if useful; QSRE controls and model narrative remain BD-CMR features. |
| `src/components/persona/ElectrophysiologyFocusPanel.tsx` | BD-CMR persona extension with links to EP lab and pacing review. | Keep the persona and navigation shell in BD-CMR; replace any EP computation with package APIs. |
| `src/types/bdcmr.ts` ECG/EP interfaces | Shared host types for telemetry and QSRE. | Define the portable signal contract in EP core and map it to the existing host types. Avoid importing the entire BD-CMR type file into EP. |
| `src/config/{simulationBoundary,personaExperiences,workspaceNavigation}.ts`, `src/types/workspace.ts`, overview card | Host safety copy, access policy, navigation. | Keep in BD-CMR. The standalone EP app must provide its own safety notice and navigation. |

The desired ownership rule is about **domain implementation**: EP algorithms, research protocol, artifacts, and reusable EP components live in electro-physiology. BD-CMR can retain thin adapters, app-specific workflow controls, and its existing design shell. That allows the host to continue working without a runtime dependency on the standalone EP website.

### Research and reproducibility dependencies

- `scripts/run-ep-research-benchmark.ts` imports the EP core **and** `src/services/miResearch/ahaSegmentProjection.ts` and `niftiVolume.ts`. Its input path is hard-coded to `examples/mi-research/emidec-dataset-1.0.1`; its output is hard-coded to `docs/artifacts`. The PTB-XL runner then reads that EMIDEC summary. These are cross-repository dependencies until the imaging adapter and paths are redesigned.
- Move the three EP CLIs: `run-ep-research-benchmark.ts`, `run-ptbxl-comparison.ts`, and `compare-opencarp-results.ts`. Move the openCARP runner and `.par` template from `docs/validation/opencarp-benchmark/`. The external openCARP result file is **not** present; it must not be represented as completed validation.
- Move and revalidate the EP tests in `tests/epEngine.test.ts`, `epResearch.test.ts`, and the EP-specific portion of `epWorkspace.test.tsx`. The last test also covers BD-CMR navigation/personas and should be split; those integration assertions stay in BD-CMR.
- The EP summaries and case CSV in `docs/artifacts/ep-*` are small, tracked, and should move with methods, seed, input hashes, schema descriptions, and regeneration commands. Move EP manuscript, research plan/progress, reproducibility checklist, and academic review packet, updating repository links and claims. BD-CMR can link to the new canonical documentation.
- The EMIDEC tree is **301 tracked files / about 63 MB** in BD-CMR, and its `Readme.txt` states CC BY-NC-SA 4.0 plus non-commercial scientific-research and access terms. BD-CMR's README says the dataset is not redistributed, while the tree is tracked in Git; resolve that contradiction before a new release. Do not copy the raw images, masks, or case records into the EP repository or package without a rights and access review. Make the research CLI accept `EMIDEC_DIR` (or a command argument), provide a small synthetic fixture for CI, and document a user-supplied local dataset workflow. Keep raw data outside published packages and Vercel output. Review whether the source repository should remove tracked raw data in a separate, carefully planned change; removing files alone would not erase Git history.
- PTB-XL source CSVs are external (`PTBXL_DIR`), while the tracked comparison summary records aggregate results and SHA-256 hashes. Preserve this split and distinguish regenerated results from copied historical artifacts.

### Current release/build constraints

- BD-CMR is a Vite static app on Vercel with a committed `package-lock.json`, `npm ci`, and three HTML entry points. The new EP repository is TanStack Start with Nitro and its own Vercel preset. They should deploy separately; BD-CMR must consume compiled packages, not import EP source through a sibling path or load the EP website in an iframe.
- The EP workbench uses Tailwind classes throughout; BD-CMR's Tailwind build currently supplies their styles. A published React package needs its **own compiled CSS** and an explicit import contract. Verify styles in both the standalone app and BD-CMR, including dynamically generated colors and production purge behavior.
- The EP viewport uses deep Three.js imports and WebGL. Check the bundled exports/types, tree shaking, server-side import safety for TanStack Start, and a no-WebGL fallback. Keeping it lazy in BD-CMR is necessary to preserve dashboard load cost.
- Schema identifiers such as `bdcmr-ep-substrate/v1`, `bdcmr-ep-artifact/v1`, `bdcmr-ep-paired-comparison/v1`, and benchmark `v1`/`v2` are persisted compatibility contracts. Treat them as legacy data formats. A new brand can introduce a versioned `ep-*` schema with readers for old exports; do not rename a schema string in place.
- The EP UI currently runs Monte Carlo, Sobol, and PDE work synchronously in a click handler. Before expanding research workloads, move heavy work to a worker or server job with progress and cancellation. This is an enhancement after behavioral parity, not a reason to change benchmark values during extraction.
- No `node_modules` directory is present in BD-CMR, so this review did not rerun its tests or build. The existing research progress document reports prior passes; capture a fresh baseline on a machine with the corporate registry before moving code.

## 2. Target architecture and dependency direction

```text
electro-physiology Git repository
  packages/core          pure TypeScript EP model, adapters, validation API
  packages/react         reusable EP lab, canvas, viewport, compiled CSS
  app (TanStack Start)   independent research site and demos
  scripts + docs         reproducible benchmarks, validation, publications
           │
           └── versioned, immutable package release
                         │
                         ▼
biodigital-cmr Git repository
  BD-CMR patient and pacing adapters, navigation, personas, safety copy
  imports EP packages by published version in package.json/lockfile
```

Suggested package split: a DOM-free `@<approved-scope>/ep-core` and a React/Three.js `@<approved-scope>/ep-react`. The standalone app consumes these packages through its **own** workspace during development; release checks install the produced tarballs into a clean temporary consumer. BD-CMR consumes immutable published versions, never `file:`, `link:`, `workspace:`, relative paths, Git branch URLs, or the standalone site's runtime API. Use named subpath exports and generated `.d.ts` files; keep React and React DOM as UI peer dependencies. Publish source maps and license/attribution files as appropriate, but exclude raw datasets, credentials, and local benchmark outputs.

Choose the registry/access model before publishing. Local installation uses the configured **corporate npm registry**. If packages are private, both BD-CMR CI and Vercel builds need read credentials with narrowly scoped access; do not commit tokens or a machine-specific registry URL. If public release is approved, publish from CI to the chosen registry and test consumption from that registry in a clean environment. The registry location is a deployment contract, not an import path. Keep the package version independent of both applications' versions.

Keep the existing TanStack Start app at the destination root or deliberately move it to `app/` in one commit; either way configure Vercel's root/build for npm workspaces, Node >=22.12, Nitro, and the `tanstack-start` preset. Establish a committed lockfile using the corporate registry while checking that `resolved` URLs are usable in both local CI and Vercel. Add a local `npm ci` and production `npm run build` gate. The current scaffold has no lockfile or installed packages yet, so Vercel readiness is configuration-level only until this gate passes.

## 3. Execution sequence and acceptance gates

### Phase 0 — Record parity baseline

1. Record source commit SHA, dataset versions and hashes, Node/npm versions, package lock, benchmark seeds, and current public exports.
2. On a machine with corporate registry access, run BD-CMR `npm ci`, `npm test`, `npm run lint`, `npm run build`, and the EP-specific tests. Save pass/fail results, not just the historical progress claims. Do not require external openCARP or PTB-XL data for ordinary CI.
3. Capture comparable UI evidence for EP mapping, preset switching, patient adapter, S1/S2 pacing, lesion/Bio-Mesh toggles, signal strip, JSON/CSV export, low-WebGL fallback, and the monitoring micro-ECG. Record bundle size and lazy-load behavior.
4. Freeze representative numerical fixtures: preset TAT, metrics, deterministic seeded sensitivity outputs, exported JSON/CSV fields, and a synthetic NIfTI-to-AHA projection. Keep numeric tolerances explicit.

**Gate:** baseline artifacts and compatibility fixtures are available to compare with the extracted implementation.

### Phase 1 — Move the pure research core

1. Create the core workspace and move all of `src/services/ep/`, preserving history and copyright notices. Replace BD-CMR prose in comments without altering equations or default values. Add a package entry point that exposes intentional APIs rather than every internal helper by default.
2. Move `computeCardiacTelemetryStep` and its signal types into core. Isolate the micro-ECG generator from `telemetryStreamService` as a pure function with inputs and outputs; decide whether it is the same model or a distinct demonstrator and test that distinction. Leave patient state, alerts, dosing, and streaming orchestration in BD-CMR.
3. Move or recreate the minimal NIfTI reader and AHA projection needed by the EP benchmark in a **research adapter** under the EP repository, using structural input types. Do not import BD-CMR's `miResearch` tree. If the reader is shared long-term, publish it as an optional subpath so the base engine stays browser/Node neutral.
4. Move EP numerical tests, add deterministic fixtures and strict import-boundary checks, then compare outputs against Phase 0. Validate legacy `bdcmr-ep-*` schema parsing and exports before introducing any new schema.

**Gate:** core builds and tests with no BD-CMR path, package, source, or runtime dependency and no React, Three.js, Vite, or Node-only imports in the default browser core entry. Legacy `bdcmr-ep-*` data identifiers remain supported as versioned compatibility formats.

### Phase 2 — Move the interactive UI and standalone research app

1. Move `src/components/ep/` into the React workspace. Keep `EpLabWorkspaceProps` behavior and exported component names for the first release. Replace the on-screen `biodigital-cmr` SDK snippet with the new package imports and update download naming only through a documented compatibility transition.
2. Package Tailwind output as versioned CSS imported from `@<approved-scope>/ep-react/styles.css`; test a consumer that has no Tailwind configuration. Keep styles scoped to the EP root to avoid altering BD-CMR's global styles. Declare React/React DOM, Three.js, and icon package relationships correctly.
3. Move reusable micro-ECG/ECG presentation behind host-neutral props. Keep QSRE-specific and persona-specific wrappers in BD-CMR. Verify SSR render, client hydration, lazy Three.js initialization, keyboard and reduced-motion behavior, and WebGL fallback in the TanStack app.
4. Replace the destination scaffold landing page with routes for the EP lab, methodology, artifact access, and research status. Reuse the same published workspace package the host will consume. Keep simulation-only notices visible in standalone and embedded modes; `compact` must not silently erase all safety context.

**Gate:** the standalone app builds and runs without BD-CMR checkout, displays the lab, and its packaged UI renders correctly in a clean React consumer.

### Phase 3 — Move validation and publication assets

1. Move EP scripts and openCARP template/runner. Parameterize input/output directories and provide `--help`, clear missing-input errors, and a synthetic CI sample. Make real EMIDEC/PTB-XL benchmarks opt-in jobs with independently acquired local data.
2. Move the tracked aggregate EP artifacts with provenance manifests. Rerun on authorized data and compare exact or tolerance-bound outputs to historical results; label old artifacts as generated under BD-CMR until independently reproduced.
3. Move EP manuscript/research/validation docs. Reconcile inconsistent status language in UI and docs, preserve the null/negative results and the unrun openCARP gate, and rewrite citation metadata for the EP repository. Keep a citation back to the originating BD-CMR commit and data sources. Obtain a rights review before any raw data transfer or archival upload.
4. Add release automation for typecheck, tests, build, package-tarball inspection, clean-install smoke test, benchmark fixture verification, and Vercel preview. Tag and publish an immutable initial package version only after these gates pass; archive the research release separately when external authorship/DOI requirements are met.

**Gate:** another developer can clone only electro-physiology, install through the authorized registry, run the app and synthetic research checks, and reproduce documented real-data commands with independently supplied datasets.

### Phase 4 — Switch BD-CMR to the released package

1. Add fixed EP package versions and refresh **only BD-CMR's own** lockfile. Import `EpLabWorkspace` lazily from the published React package; map `PatientProfile` to `EpPatientInput` explicitly and pass the existing pacing flag and boundary notice. Avoid sharing BD-CMR types across the package boundary.
2. Point QSRE telemetry calls and monitoring waveform display at package APIs through thin local adapters. Preserve current defaults, sampling, timestamps, alert interactions, navigation IDs, persona access, export behavior, and route/deep-link behavior. Keep only host-specific EP integration code.
3. Remove duplicate engine/UI source and old benchmark scripts after all imports and tests use the package. Update `src/index.ts` either to forwarding exports marked deprecated for one transition release or to a documented breaking change; inventory downstream consumers first.
4. Update BD-CMR docs to link to EP's canonical methodology and artifact release. Ensure its Vite build and Vercel deployment require only published package access, not a sibling checkout, symlink, local data path, or EP website availability.

**Gate:** BD-CMR `npm ci`, typecheck, full test suite, production build, and Vercel preview pass from a clean checkout. EP mapping and other ECG/telemetry surfaces match Phase 0 behavior and safety copy. A static dependency scan finds no copied EP solver or `file:`/relative repository dependency.

### Phase 5 — Prove independent evolution

1. Change an EP-only feature or benchmark in electro-physiology, release a new package version, and deploy its site without changing BD-CMR. Confirm BD-CMR stays pinned and unaffected.
2. Upgrade BD-CMR in a separate PR, run consumer contract/UI tests, and deploy its preview. Use semantic versioning for API/schema changes and publish a migration note for breaking releases.
3. Retain the previous package tarball/version and BD-CMR lockfile as the rollback path. Roll back BD-CMR by restoring its previous dependency version, not by copying source back.

**Final acceptance:** either repository builds, tests, deploys, and releases from a clean checkout without the other repository present; BD-CMR uses an explicit, immutable EP package version and continues its existing user flows.

## 4. Decisions to settle before the first published package

1. **Package scope and registry:** select an owned scope and a registry readable by local development, CI, and Vercel. Keep credentials in CI/Vercel secrets.
2. **Raw EMIDEC stewardship:** verify original access/redistribution rights and decide how to address the tracked data and Git history in BD-CMR. This does not block a dataset-free core/UI extraction, but it blocks copying or republishing raw data.
3. **Public API compatibility:** identify any external imports from BD-CMR's `src/index.ts`; choose one-release forwarding exports or a coordinated breaking release.
4. **Artifact schema transition:** preserve `bdcmr-ep-*` readers and historical provenance; decide when to mint new schema IDs and how long to support old imports.
5. **Clinical/research review:** keep the simulation-only boundary and openCARP status explicit. Independent code release can proceed with honest limitations; claims of external validation or clinical suitability require the pending work described in the research checklist.

## Dataset scope amendment — 2026-12-22

The user requested a local copy of the available EMIDEC training set and the complete PTB-XL 1.0.3 and PTB-XL+ 1.0.1 releases, with all raw files Git-ignored. This supersedes the earlier assumption that raw data would remain solely in BD-CMR. Keep `data/` out of Git, npm packages, and Vercel, preserve provider licenses and checksum manifests, and verify transfers. The independent EMIDEC and PTB-XL aggregate benchmarks should run from the local versioned directories. EMIDEC registration and non-commercial terms still govern any subsequent access or redistribution. See [dataset documentation](datasets.md) and [implementation progress](implementation-progress.md).
