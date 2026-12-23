# Research data source catalog

**Checked:** 2026-12-23 against the providers' source pages. This is the index for datasets currently used and those considered for expansion. “Open access” describes a provider's download policy, not permission to ignore its license or to publish case-level records. The repository code license does not replace a data license. Raw and case-level files belong in Git-ignored `data/` or `artifacts/generated/`, never `public/` or a Vercel deployment. See [local dataset operations](datasets.md) and [study prioritization](dataset-expansion-opportunities.md).

## At a glance

| Dataset | State here | Access and license | Modalities and outcomes | Most defensible use |
| --- | --- | --- | --- | --- |
| [EMIDEC](https://www.emidec.com/dataset) | Local 100-case training release | Personal registration; CC BY-NC-SA 4.0 and non-commercial research terms | LGE-CMR, infarct/no-reflow masks and clinical text; no linked EP signal or longitudinal outcome in this pipeline | MRI geometry and *modeled* EP sensitivity |
| [PTB-XL 1.0.3](https://physionet.org/content/ptb-xl/1.0.3/) | Local, manifest verified | Open access; CC BY 4.0 | 12-lead ECGs, patient IDs and recording-time annotations; no future outcome here | Observed ECG exploration and internal annotation analysis |
| [PTB-XL+ 1.0.1](https://physionet.org/content/ptb-xl-plus/1.0.1/) | Local, manifest verified | Open access; CC BY 4.0 | Automated ECG features and fiducials **derived from PTB-XL** | Compare ECG measurement algorithms; not an independent cohort |
| [MUSIC 1.0.1](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) | Metadata and codebook local; no waveforms | Open access; ODbL 1.0 | Enrollment ECG/Holter, clinical data, follow-up and adjudicated cause of death | Focused longitudinal sudden-death feasibility study |
| [LUDB 1.0.1](https://physionet.org/content/ludb/1.0.1/) | Candidate; not downloaded | Open access; ODC Attribution 1.0 | 12-lead ECG and expert wave-boundary annotations | Independent measurement/delineation checks |
| [PhysioNet/CinC 2021](https://physionet.org/content/challenge-2021/1.0.3/) | Candidate; not downloaded | Open access; CC BY 4.0 | Multi-source 12-lead ECG and diagnosis codes; no future outcomes | Cross-source label robustness after removing PTB overlap |
| [MIMIC-IV-ECG 1.0](https://physionet.org/content/mimic-iv-ecg/1.0/) | Candidate; not downloaded | Open access; ODbL 1.0 | 12-lead ECG, machine measurements, patient linkage IDs | Large external ECG measurement study |
| [MIMIC-IV clinical 3.1](https://physionet.org/content/mimiciv/3.1/) | Candidate; no access asserted | Credentialing, CITI training and signed DUA required | ED/ICU clinical records and outcomes, linkable to MIMIC-IV-ECG subject IDs | Carefully timed outcome studies after authorization |
| [MyoPS++ / CARE 2024](https://zmic.org.cn/care_2024/track4/) | Candidate; not downloaded | Challenge registration/rules; reuse rights must be confirmed | Multi-center LGE/T2/cine CMR and scar/edema masks; no linked EP outcomes stated | External MRI geometry-domain test |
| [UK Biobank](https://www.ukbiobank.ac.uk/about-us/how-we-work/access-to-uk-biobank-data/) | Longer-term candidate; no access asserted | Approved research project, restricted analysis platform and fees | Cardiac imaging, ECG and longitudinal health data can be linked within the approved project | Multimodal epidemiology after cohort and access review |

## Currently held datasets

### EMIDEC

- **Provider/version:** [EMIDEC dataset page](https://www.emidec.com/dataset); local directory `data/emidec-dataset-1.0.1/`. The 100 locally available training cases include 33 normal and 67 pathological cases; the provider separately describes a 50-case contest test set that is **not held here**. The local copy was hash-matched to biodigital-cmr during migration.
- **Rights/citation:** [CC BY-NC-SA 4.0 plus non-commercial scientific research terms](https://www.emidec.com/dataset); provider requests Lalande et al., *Data* 2020, doi:[10.3390/data5040089](https://doi.org/10.3390/data5040089). Registration is personal; do not redistribute the MRI, masks, clinical text or case-level results without checking the terms.
- **Scientific boundary:** The real data are images and segmentation labels. Conduction, activation, channels and vulnerability are model outputs. No ECG or later VT event is linked to these same cases in this repository. The [v3 aggregate](artifacts/ep-emidec-benchmark-v3-summary.json) reports reachability and undefined paired comparisons.

### PTB-XL and PTB-XL+

- **Provider/versions:** [PTB-XL 1.0.3](https://physionet.org/content/ptb-xl/1.0.3/), doi:[10.13026/kfzx-aw45](https://doi.org/10.13026/kfzx-aw45), locally `data/ptb-xl/1.0.3/`; [PTB-XL+ 1.0.1](https://physionet.org/content/ptb-xl-plus/1.0.1/), doi:[10.13026/g6h6-7g88](https://doi.org/10.13026/g6h6-7g88), locally `data/ptb-xl-plus/1.0.1/`. Both use CC BY 4.0. Provider releases are 3.0 GB and 2.0 GB uncompressed, respectively.
- **Integrity:** The complete local provider manifests were verified on 2026-12-23: 87,203/87,203 PTB-XL files and 368,764/368,764 PTB-XL+ files. See [verification command and layout](datasets.md).
- **Scientific boundary:** PTB-XL+ is a feature extraction from PTB-XL, not replication. The local snapshot contains 21,799 ECG records from 18,869 pseudonymized patients. Its diagnostic classes are labels attached to the ECG, and its six-feature model targets a same-record annotation. Neither source provides the future arrhythmia or treatment outcomes needed for prognosis. See [patient-centered methods](patient-centered-research.md).

## Candidate sources with real follow-up or large independent ECG cohorts

### MUSIC: first longitudinal candidate

- **Source:** [MUSIC 1.0.1](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/), doi:[10.13026/z3m7-rf58](https://doi.org/10.13026/z3m7-rf58). Open access under [ODbL 1.0](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/). Full release 90.2 GB uncompressed; the [`subject-info.csv` metadata](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/subject-info.csv) are about 301 KB.
- **Design:** 992 ambulatory heart-failure patients from eight Spanish hospitals, enrollment resting ECG and 24-hour 2/3-lead Holter, median 44-month follow-up. The provider reports 94 sudden cardiac deaths and 111 pump-failure deaths. The [published codebook](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/subject-info_codes.csv) lists SCD cause code `3` and pump-failure codes `6–7`, plus study exit and follow-up fields.
- **Value and constraint:** This is the first candidate here with measured ECG and a later clinical endpoint on the same person. A simple, prespecified competing-risk analysis is more credible than a high-dimensional model with 94 SCD events. It contains no CMR and must not be joined to EMIDEC/PTB-XL patients. Audit missingness, censoring and cause coding in metadata before a waveform download.
- **Local status:** `subject-info.csv` and its two small codebook files are now in ignored `data/music/1.0.1/`; no MUSIC waveform was downloaded. The [aggregate metadata feasibility audit](artifacts/music-metadata-feasibility.json), public `/music` research route, and [ten-case pilot workflow](ten-patient-pilot-and-paper.md) show what can be done without the 90.2 GB waveform release. Cause code `0` must not be read as a survivor count because it also covers lost-to-follow-up or transplant exits. Post-hoc QRS/LVEF group counts are descriptive, not adjusted event risks.

### MIMIC-IV-ECG and MIMIC-IV clinical

- **ECG source:** [MIMIC-IV-ECG 1.0](https://physionet.org/content/mimic-iv-ecg/1.0/), doi:[10.13026/4nqg-sb35](https://doi.org/10.13026/4nqg-sb35), is open under ODbL 1.0. About 800,000 10-second 12-lead ECGs from nearly 160,000 people; 90.4 GB uncompressed. It includes machine measurements and linkage IDs.
- **Clinical source:** [MIMIC-IV 3.1](https://physionet.org/content/mimiciv/3.1/) is **credentialed health data**, requiring individual approval, required CITI training and a signed data-use agreement. Do not treat the open ECG release as authorization for the clinical tables.
- **Validity concern:** The ECG provider warns that machine clocks may be out of sync with other modules and some ECGs occur outside ED/ICU encounters. Before any prognosis claim, establish ECG-before-outcome ordering, assess match coverage and exclusions, and check timing anomalies. No CMR is provided by this pair.

### PhysioNet/CinC 2021 and LUDB

- **Challenge 2021:** [Version 1.0.3](https://physionet.org/content/challenge-2021/1.0.3/), doi:[10.13026/34va-7q14](https://doi.org/10.13026/34va-7q14), is open CC BY 4.0, 12.6 GB uncompressed, with more than 88,000 public training ECGs from multiple sources. [Its source list explicitly includes PTB and PTB-XL](https://physionet.org/content/challenge-2021/1.0.3/); exclude those before calling an evaluation independent of PTB-XL. Match diagnoses carefully across coding systems and report results by source. It has no longitudinal endpoint.
- **LUDB:** [Version 1.0.1](https://physionet.org/content/ludb/1.0.1/), doi:[10.13026/eegm-h675](https://doi.org/10.13026/eegm-h675), is open under ODC Attribution 1.0. Its 200 12-lead ECGs have cardiologist-marked P/QRS/T boundaries; total uncompressed size 23.6 MB. Use it to check QRS onset/offset and wave delineation, not to claim prognostic performance.

## Candidate imaging and linked multimodal sources

- **MyoPS++ / CARE 2024:** [Official challenge page](https://zmic.org.cn/care_2024/track4/) describes 250 patients from seven centers, with LGE for all and T2/cine for subsets, plus scar and edema labels. Registration and challenge rules apply; do **not** assume a general open license or permission to redistribute. This could test whether the EMIDEC geometry adapter transfers across centers. It cannot validate measured EP or later arrhythmia risk by itself.
- **UK Biobank:** [Access policy](https://www.ukbiobank.ac.uk/about-us/how-we-work/access-to-uk-biobank-data/) and [fees](https://www.ukbiobank.ac.uk/use-our-data/fees/) describe approved research access through a restricted analysis platform. Linked imaging, ECG and follow-up can support a multimodal question after approval, but the available CMR subset and scar phenotype must be checked before proposing an infarct-specific mechanism. It is not public download data.

## Cross-dataset identity and independence rules

1. **Only provider-declared identifiers permit patient linkage.** EMIDEC, PTB-XL, MUSIC, LUDB, MIMIC and MyoPS++ patient identifiers cannot be matched across providers. PTB-XL+ is explicitly derived from PTB-XL; MIMIC-IV-ECG and MIMIC-IV clinical have provider-declared subject linkage subject to clinical-data access rights.
2. **External evaluation needs source separation.** Challenge 2021 includes PTB-XL; split out the PTB portion. Different diagnostic label vocabularies need a documented mapping, and independent-site performance should be reported separately.
3. **Outcome meaning matters.** ECG annotation recovery, waveform boundary detection, simulated activation, observed sudden death, and treatment response are different targets. Never use one as a substitute label for another.
4. **Storage and distribution:** Keep raw files local and ignored; verify provider checksums and retain their licenses. A public app should expose only permitted, minimized derived data. Patient-level exports require a separate rights review even when the original release is open.

## Recommended acquisition sequence

1. MUSIC metadata and codebook only; audit outcome feasibility and prespecify analysis.
2. LUDB for independent signal measurement verification.
3. Non-PTB sources from Challenge 2021 for external ECG label robustness.
4. MIMIC-IV-ECG machine-measurement metadata and selected waveforms after a storage plan; seek individual MIMIC-IV clinical access only for an approved longitudinal study.
5. Registered MyoPS++ or approved UK Biobank work only when the study question and rights are settled.

**Only MUSIC's small metadata and codebook have been downloaded among the candidates.** No candidate waveform, MRI or restricted clinical file has been downloaded. The MUSIC audit is descriptive feasibility, not a fitted model or validated result.
