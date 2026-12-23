# Small-data pilot: ten cases per source

**Status: executable local feasibility/demo cohort, not a validation study.** The three sources contain **different people**. The pilot selects 10 EMIDEC MRI cases, 10 PTB-XL ECG patients, and 10 MUSIC heart-failure patients: 30 unlinked people, not 10 people with MRI, ECG and outcomes together. No cross-source patient matching is possible. See the [source catalog](research-data-source-catalog.md) for provenance, rights and limits.

## Practical answer

A 10-person sample is suitable for a software walkthrough, manual quality review, algorithm debugging, and an explicitly labeled illustrative case series. It is too small to estimate diagnostic accuracy, survival discrimination, calibration, subgroup performance or a treatment effect. Choosing 10 favorable outcomes would make those estimates worse. A publishable **research software/methods** article could use ten cases as examples while grounding its methods claims in the complete 100-case EMIDEC benchmark, numerical verification and independent reproduction. A prognostic paper should use the full appropriate longitudinal cohort and an independent validation set, not the ten displayed patients.

The [MUSIC release](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) allows an intermediate route: its `subject-info.csv` is only about 301 KB but contains baseline clinical/ECG measurements and follow-up fields for **992 patients**. The full waveform release is about 90 GB and is unnecessary for a metadata-only feasibility analysis. This metadata is now local under ignored `data/music/1.0.1/`; no MUSIC waveform was downloaded. A first [aggregate audit](artifacts/music-metadata-feasibility.json) confirms 992 rows and 94 SCD codes, with 684 people meeting a deliberately strict baseline-completeness rule. Cause code `0` is **not** a clean survivor category: some people were lost to follow-up or transplanted. Event-time and censoring semantics must be resolved before fitting a prognostic model.

## Fixed selection rules

`npm run research:pilot` writes the ignored `artifacts/generated/ten-patient-pilot-manifest.json` and `ten-patient-emidec-cases.csv`. It uses `scripts/build-ten-patient-pilot.py` with seed string `ep-ten-patient-pilot-v1` and a SHA-256 rank of identifiers within predefined strata. Source file hashes and selection rules are embedded in the manifest. Running it twice on unchanged inputs must produce the same bytes.

| Source | Ten-case rule | What is deliberately excluded from selection |
| --- | --- | --- |
| EMIDEC | 3 normal, 3 infarct without no-reflow, 4 infarct with no-reflow; hash rank by case ID within each observed mask category | Modeled activation, vulnerability, model success/failure and any clinical outcome |
| PTB-XL | First ECG by ID per patient with a valid QRS and no listed signal/pacemaker flag; 5 NORM-only and 5 MI/no-CD, with fixed sex quotas; hash rank within strata | The diagnostic model's score, fold performance and any future outcome |
| MUSIC | Both Holter and high-resolution ECG marked available; complete, plausible age, QRS and LVEF; hash rank ten patient IDs | Follow-up duration and cause of death. These are attached **after** selection for local illustration only. |

The PTB and EMIDEC samples are intentionally diagnosis/anatomy enriched. They are not representative prevalence samples. The MUSIC sample is outcome-blind; it happens to include one SCD code among ten, which must not be treated as an event-rate estimate or model validation. MUSIC codebook and clinical fields remain local. All selected identifiers and person-level results in the manifest are ignored by Git.

## Run without large downloads

From this repository, using existing local EMIDEC/PTB-XL data:

```sh
npm run benchmark:ep-emidec
npm run research:music-audit
npm run research:pilot
```

The MUSIC metadata and codebook were downloaded from the [official open PhysioNet release](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/), under ODbL 1.0, into ignored `data/music/1.0.1/`. To reproduce that **small** metadata download elsewhere:

```sh
mkdir -p data/music/1.0.1
curl -fL -o data/music/1.0.1/subject-info.csv https://physionet.org/files/music-sudden-cardiac-death/1.0.1/subject-info.csv
curl -fL -o data/music/1.0.1/subject-info_codes.csv https://physionet.org/files/music-sudden-cardiac-death/1.0.1/subject-info_codes.csv
curl -fL -o data/music/1.0.1/subject-info_definitions.csv https://physionet.org/files/music-sudden-cardiac-death/1.0.1/subject-info_definitions.csv
```

No public npm registry is needed; these commands use Python's standard library and existing repo scripts. The research snapshot and full EMIDEC benchmark require the already held local data. If a researcher lacks EMIDEC access, they must register with the provider rather than receive someone else's copy.

## Demonstration storyboard

1. **MRI anatomy to model:** open `/emidec` and import ignored `artifacts/generated/ten-patient-emidec-cases.csv`. For each of the 10, show observed tissue counts beside modeled activation; identify undefined timing where no common healthy cell is reached. The files stay in the browser.
2. **Observed ECG and annotations:** open `/` and search the ten ECG IDs from the local manifest. Optionally load each selected PTB-XL `.hea`/`.dat` file using the existing browser-only waveform reader. Explain algorithmic QRS measurements, annotation uncertainty and the absence of future outcomes.
3. **Actual follow-up, without prediction claims:** open `/music` to see aggregate outcome counts for all 992 records; optionally import the ignored pilot manifest in the browser to show enrollment age/QRS/LVEF and follow-up status for the selected ten. This is an observed record sequence, not a calibrated probability. No MUSIC waveform or MRI is available in this pilot.
4. **Research ledger:** present the [MUSIC metadata aggregate audit](artifacts/music-metadata-feasibility.json), [EMIDEC v3 benchmark](artifacts/ep-emidec-benchmark-v3-summary.json), and [PTB-XL methods](patient-centered-research.md) with their denominators, negative findings and limits. Never join rows across sources.

## Paper options and evidence gates

| Paper type | Ten-case role | Required main analysis |
| --- | --- | --- |
| Research software or reproducibility | Examples and usability walkthrough | Independent installation/reproduction, API/tests, full 100-case EMIDEC method benchmark, reference-solver verification and source-compatible release |
| Computational EP methods | Predefined anatomical examples and failure review | All eligible EMIDEC masks, stable uncertainty estimates, independent numerical comparison, clear reachability accounting and null results |
| MUSIC observational/prognostic | Ten outcome-blind vignettes only | Full justified cohort, frozen prediction time/horizon, time-to-event and competing-event definitions, missingness, baseline comparison, internal validation and independent external cohort |

**Do not claim** that the 30 unlinked pilot cases establish a patient-level MRI-to-ECG-to-outcome mechanism. Do not publish the ignored person-level manifest or EMIDEC case files without checking provider terms. A demonstration can be convincing because it shows exact inputs, computed outputs and failures honestly; it does not need an unsupported performance number.

### Concrete first-paper outline

**Provisional title:** *A reachability-aware, reproducible electrophysiology research workflow with public MRI and ECG cohorts: a feasibility study.* This would be a **software/computational methods** paper, not a clinical prediction paper. The first sentence of its abstract should identify the datasets as unlinked, and its conclusion should not claim patient-specific risk.

1. **Introduction:** Why paired activation comparisons can be biased when modeled tissue becomes unreachable; state the testable software/methods question and prior art.
2. **Methods:** Source rights and versions; EMIDEC geometry and paired conditions; common-cell reachability definitions; deterministic sampling and full-cohort run; numerical solver and uncertainty checks.
3. **Results:** Full 100-case EMIDEC reachability and timing distributions, including undefined/negative cases; ten anatomy vignettes selected before inspecting model outputs; PTB-XL and MUSIC demonstrations only as separate data-access/workflow examples.
4. **Independent verification:** Matched reference-solver results and a second investigator's fresh-clone reproduction. These are **pending** and needed before strong numerical claims.
5. **Limitations:** 2D projection, model assumptions, no linked CMR–ECG–outcome patients, no clinical validation, small illustrative sample and dataset reuse terms.

Suggested figures are a cohort/rights flow, a paired reachability diagram with an undefined-timing example, and a distribution of all EMIDEC case effects with the ten preselected examples marked. Do not make a figure that visually aligns an EMIDEC case with a PTB-XL or MUSIC patient as if they were the same person.

## Other sources without a full download

- [LUDB](https://physionet.org/content/ludb/1.0.1/) is only 13.8 MB compressed in full; a ten-record subset could validate ECG wave boundaries, but is not needed for the first pilot and has no outcomes.
- [PhysioNet/CinC 2021](https://physionet.org/content/challenge-2021/1.0.3/) and [MIMIC-IV-ECG](https://physionet.org/content/mimic-iv-ecg/1.0/) expose file/record listings for targeted waveform retrieval. Choose cases by a frozen source-specific rule, then download exact WFDB files; never download the full 12.6 GB or 90.4 GB just to build ten examples. The Challenge contains PTB-XL, so exclude its PTB source for independent evaluation. MIMIC clinical outcome linkage remains credentialed and has timestamp caveats.
- [MyoPS++](https://zmic.org.cn/care_2024/track4/) and [UK Biobank](https://www.ukbiobank.ac.uk/about-us/how-we-work/access-to-uk-biobank-data/) require registration or approved access. No local ten-case selection can be promised until those access rights and permitted uses are established.
