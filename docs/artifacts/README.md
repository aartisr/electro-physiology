# EP benchmark artifacts

`ep-emidec-benchmark-summary.json` and `ep-ptbxl-comparison-summary.json` are **historical v2/source artifacts** imported from biodigital-cmr. Their methods and results are retained for provenance, not as the current validated claim. The former EMIDEC per-case CSV was removed from this public-facing folder; current case-level output is produced only under ignored `artifacts/generated/`.

`ep-emidec-benchmark-v3-summary.json` is the current aggregate result of `npm run benchmark:ep-emidec` on all 100 locally available EMIDEC training masks. Version 3 compares activation on jointly reached healthy cells, records lost reachability and earlier activation, and leaves timing differences undefined when no jointly reached reference cells exist. It therefore differs from the historical artifact by design. See [publication-research-program.md](../publication-research-program.md) for interpretation and validation gates.

Raw EMIDEC files remain local and Git-ignored under their personal registration and non-commercial research terms. PTB-XL/PTB-XL+ raw releases also remain local and ignored. The current aggregate artifact is reproducible from authorized local data with the documented npm command; no case-level EMIDEC results are packaged for deployment.

`music-metadata-feasibility.json` is a version 2 aggregate-only audit of the open MUSIC `subject-info.csv` (992 people). It records a source SHA-256, reconciled outcome/exit code counts, masked numeric ages, baseline completeness, and post-hoc QRS/LVEF count strata. The strata are descriptive counts, not event rates or a risk model. The MUSIC person-level source and the [ten-case pilot manifest](../ten-patient-pilot-and-paper.md) remain Git-ignored locally.
