# Local research datasets

For all current and candidate sources, including access rights, overlap and outcome availability, see the [research data source catalog](research-data-source-catalog.md).

Raw datasets live under the Git-ignored `data/` directory. They are available to local research commands and are excluded from npm packages, Git, and Vercel builds. The repository's Apache-2.0 code license does not replace the data providers' licenses.

| Local directory | Source and version | Access and attribution |
| --- | --- | --- |
| `data/emidec-dataset-1.0.1/` | [EMIDEC dataset](https://www.emidec.com/dataset), 100-case training set copied from the local BD-CMR checkout | Personal registration; CC BY-NC-SA 4.0 and non-commercial scientific research terms. Cite Lalande et al., *Data* 2020, 5, 89. |
| `data/ptb-xl/1.0.3/` | [PTB-XL v1.0.3](https://physionet.org/content/ptb-xl/1.0.3/) | Open access under CC BY 4.0. Cite Wagner et al., PhysioNet DOI `10.13026/kfzx-aw45` and the original publication. |
| `data/ptb-xl-plus/1.0.1/` | [PTB-XL+ v1.0.1](https://physionet.org/content/ptb-xl-plus/1.0.1/) | Open access under CC BY 4.0. Cite Strodthoff et al., PhysioNet DOI `10.13026/g6h6-7g88` and the original publication. |

The EMIDEC provider also describes a separate 50-case contest test set. It was not present in the BD-CMR checkout, and the provider says test data is available only during the contest. This local transfer covers the complete available 100-case training set; adding the test set requires an authorized copy or provider access.

The EMIDEC copy has 301 files; all file hashes matched the local source during migration. PTB-XL and PTB-XL+ were downloaded from PhysioNet's official `physionet-open` S3 bucket. Their bundled manifests verified 87,203/87,203 and 368,764/368,764 files, respectively, with zero errors on 2026-12-23. Keep their `LICENSE.txt`, `RECORDS`, and `SHA256SUMS.txt` files with the downloaded data. Recheck the PhysioNet manifests after each refresh:

```sh
python3 scripts/verify-physionet.py
```

The EMIDEC benchmark reads `data/emidec-dataset-1.0.1` by default or `EMIDEC_DIR`. The PTB-XL benchmark reads the versioned PTB-XL and PTB-XL+ directories by default or `PTBXL_DIR` and `PTBXL_PLUS_DIR`. New results go to ignored `artifacts/generated` unless `EP_ARTIFACT_DIR` is set. Historical aggregate artifacts remain under `docs/artifacts`.

To refresh the open PhysioNet data from the official source:

```sh
aws s3 sync s3://physionet-open/ptb-xl/1.0.3/ data/ptb-xl/1.0.3/ --no-sign-request
aws s3 sync s3://physionet-open/ptb-xl-plus/1.0.1/ data/ptb-xl-plus/1.0.1/ --no-sign-request
```

Do not put raw files under `public/`, commit them to Git, include them in npm tarballs, or deploy them to Vercel. For EMIDEC, obtain any missing data through the provider's registration process rather than redistributing another participant's copy.
