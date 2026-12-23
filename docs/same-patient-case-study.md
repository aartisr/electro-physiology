# Same-patient case studies: what the current data can support

## Can PTB-XL, EMIDEC and MUSIC be linked to one person?

No verified cross-dataset patient key exists in the releases held by this repository. Their identifiers are local to each source, and the cohorts were collected by different groups for different purposes. Matching on age, sex, ECG appearance, diagnosis or a similar MRI would create a false identity link. Do not describe three source cases as one patient, even for a demonstration.

The [PTB-XL release](https://physionet.org/content/ptb-xl/1.0.3/) supplies ECG recordings and recording-time metadata. The [EMIDEC release](https://www.emidec.com/dataset) supplies MRI and tissue masks from its own cases. The [MUSIC release](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) supplies baseline ECG and clinical data plus longitudinal outcome fields under the same MUSIC subject identifiers. Only the last source currently supports a within-person measurement-to-follow-up case in this repo.

## Case study implemented now

The `/music#same-patient-cases` section presents ten locally selected MUSIC subjects. For one case at a time it shows baseline QRS, baseline LVEF, age and the recorded follow-up category in chronological order. These values come from one source subject row. The selection rule is outcome-blind and reproducible; see [ten-patient-pilot-and-paper.md](ten-patient-pilot-and-paper.md).

Run `npm run research:pilot`, then open the Git-ignored `artifacts/generated/ten-patient-pilot-manifest.json` in the case-study section. The browser reads the file locally. The deployed site contains neither person-level MUSIC rows nor the local manifest. The current local pilot has no downloaded MUSIC waveform and no MRI for these subjects. The UI therefore makes no waveform or tissue-model claim about a displayed person.

This is a research illustration, not a ten-person risk estimate. The meaning of the follow-up interval and censoring fields still needs independent review before time-to-event inference. A recorded sudden cardiac death category is not proof that a specific ECG measure caused the event.

## How to achieve the full case study

1. Obtain an institutionally authorized cohort in which the **same subject ID** has ECG, cardiac MRI, clinical context, treatments and dated follow-up outcomes. Confirm data-use rights and any limits on case-level display.
2. Define the measurement time, endpoint, competing events and missingness rules before viewing results. Check that ECG and MRI truly precede the outcome.
3. Validate the MRI-to-electrical-model method independently. Show measured and modeled values separately, with model uncertainty and failure cases.
4. Build a patient-level case view only after verifying the joins and provenance. Include source ID mapping in a private audit log, not in the published UI.
5. Use cases to explain a prespecified full-cohort analysis, then test the result in an independent cohort. Cases alone cannot establish incremental prediction or clinical utility.

The [research data source catalog](research-data-source-catalog.md) lists possible linked-cohort routes and their access restrictions. None is claimed to be available for these cross-source joins today.
