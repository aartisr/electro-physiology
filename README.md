# Electro Physiology

An independent [TanStack Start](https://tanstack.com/start/latest) research app and reusable electrophysiology packages. `packages/core` contains the simulation and validation API. `packages/react` contains the interactive lab and its compiled CSS. `packages/research-theme` contains the shared Paper, Night and host-inherited theme contract. The app consumes the same packages intended for downstream hosts. Nitro v3 provides the Vercel server build.

## Local development

Use Node 22.22 or newer within the 22.x line. The project `.npmrc` uses the public npm registry. The three `@aartisr` packages are local workspaces in this repository; they do not need to be published for this app to build.
The root package's `"private": true` prevents accidental publication of the app as an npm package; it does not limit the visibility of the Vercel site or Git repository.

```sh
nvm use
npm install
npm run dev
```

Open <http://localhost:3000> for the real PTB-XL patient-record explorer. Begin at `/journey` for the [guided research story](docs/research-user-journey.md) connecting the separate evidence sources and their limits. `/music` shows the source-audited MUSIC heart-failure cohort and can read the ignored ten-case manifest locally in the browser; `/emidec` reads your generated MRI case CSV locally. The simulation lab is optional. Run `npm test`, `npm run typecheck`, and `npm run build` before deploying. The first `dev` or `build` run generates `src/routeTree.gen.ts` from the files in `src/routes`.

The root npm workspace builds the theme, core and React packages before the app. Package consumers import `@aartisr/ep-core` for calculations, `@aartisr/ep-react` plus `@aartisr/ep-react/styles.css` for the lab, and `@aartisr/research-theme/styles.css` for a shared host-controlled palette. See the [five-site theme review and host integration contract](docs/research-theme-system.md). Version `v0.1.0` is available as three compiled archives in the [GitHub release](https://github.com/aartisr/electro-physiology/releases/tag/v0.1.0); no npm registry publication is required. Host projects can vendor those exact archives and pin their hashes.

## Research inputs

The full local EMIDEC training copy and PTB-XL/PTB-XL+ releases stay in Git-ignored `data/`; see [dataset sources, licenses, checksums, and layout](docs/datasets.md). Use the default local directories or override them when running full benchmarks:

```sh
EMIDEC_DIR=/path/to/emidec npm run benchmark:ep-emidec
PTBXL_DIR=/path/to/ptb-xl/1.0.3 PTBXL_PLUS_DIR=/path/to/ptb-xl-plus/1.0.1 npm run benchmark:ep-ptbxl
```

The historical v2 aggregates in `docs/artifacts` were generated in BD-CMR and were reproduced byte for byte before the research-method correction. The current EMIDEC v3 aggregate is stored separately there: it accounts for lost activation reachability and explicitly leaves some timing comparisons undefined. Case-level EMIDEC output and new benchmark runs stay in ignored `artifacts/generated` by default. Set `EP_ARTIFACT_DIR` to choose another local output location. The openCARP runner is a template; an external openCARP run has not been completed here.

The committed, attributed PTB-XL explorer snapshot can be regenerated with `npm run research:snapshot` from the verified local data. Run `npm run research:diagnostic-baseline` afterward to reproduce the patient-separated MI-versus-NORM annotation baseline. See [selection rules, findings, calibration, limits, and the prognosis research plan](docs/patient-centered-research.md).

For a small, local-only walkthrough, `npm run research:music-audit` audits the already downloaded ~301 KB MUSIC metadata and `npm run research:pilot` deterministically selects ten illustrative cases from each of EMIDEC, PTB-XL and MUSIC. The three cohorts are unrelated; the [pilot and paper guide](docs/ten-patient-pilot-and-paper.md) explains the demo, permitted claims and the full-cohort analyses needed for a paper. The [MUSIC next-steps plan](docs/next-steps-music-and-ep.md) records the outcome-code and follow-up-time questions that must be resolved before survival analysis or risk prediction.

## Deploy to Vercel

Import this repository as a Vercel project. The committed `vercel.json` selects the TanStack Start framework preset. Nitro builds the server for Vercel Functions. Set the project root to the repository root, the Node version to 22.x, and use the standard `npm run build` command. Dependencies install from the public npm registry; no package registry credentials are needed. Raw datasets remain in Git-ignored `data/` and are not required for the deployment. The committed `public/research/ptbxl-records.json` is a minimized, record-level research artifact served by the site.

Run `npm ci`, `npm run verify:public-deploy`, `npm test`, `npm run typecheck`, and `NITRO_PRESET=vercel npm run build` before release. The build runs the public-dependency check automatically. See [deployment checks and data scope](docs/vercel-deployment.md).

The application has its own package manifests, source tree, configuration, and Git repository. It has no runtime or build dependency on another local project. See [the extraction plan](docs/electrophysiology-extraction-plan.md) and [implementation progress](docs/implementation-progress.md).
