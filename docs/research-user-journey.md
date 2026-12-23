# Guided research journey

**Updated 2026-12-23:** `/journey` follows one question: can measured electrical timing and a plausible tissue mechanism help explain later events? Each source contributes a different kind of evidence. The page keeps patient observations separate from simulations and does not present people from separate datasets as one case.

Research-page excursions now preserve chapter context through an [evidence detour trail](journey-continuity-design.md), so visitors can inspect a source and continue with the next chapter.

## The visitor's path

| Chapter | Question the visitor can answer | Source | Boundary made visible |
| --- | --- | --- | --- |
| Measure the signal | What can an ECG tell us about electrical timing? | PTB-XL / PTB-XL+ | A recording-time measurement is not a later outcome. |
| Test a mechanism | Could injured tissue alter how an electrical wave travels? | EMIDEC and local solver | MRI masks are observed; activation timing is simulated. |
| Check outcomes | Are baseline ECG measures associated with later events in the same people? | MUSIC | MUSIC has ECG and follow-up within its own cohort; counts are not individual risk, and endpoint timing and censoring need review. |
| Design the study | Does a validated tissue-based electrical feature add useful information beyond established measures? | Future linked cohort | ECG, CMR, clinical context, treatments and dated outcomes must belong to the same people, with a prespecified analysis and independent validation. |

The opening evidence map names each source and its role. **There are no verified patient identity links among the PTB-XL, MUSIC and EMIDEC cohorts.** The diagram is conceptual, not an ECG trace, MRI image, or individual patient trajectory. Each step makes the electrophysiology relevance explicit and pairs an aggregate finding with the limit of that source.

The research conclusion distinguishes two practical paths. An observational ECG-and-outcomes association study in MUSIC may be feasible after an endpoint and follow-up audit. A study of the full tissue mechanism requires a linked ECG, MRI and outcomes cohort, model validation and independent testing. The current data do not establish a causal explanation or validated patient-level prediction.

The MUSIC chapter links directly to a [same-person case-study workflow](same-patient-case-study.md). It joins measurements and follow-up only within MUSIC. PTB-XL and EMIDEC remain separate source examples.

The framing follows the [American Heart Association's explanation of ECG electrical activity](https://www.heart.org/en/health-topics/heart-attack/diagnosing-a-heart-attack/electrocardiogram), the [PTB-XL dataset description](https://physionet.org/content/ptb-xl/1.0.3/), the [MUSIC cohort and outcomes description](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/), and the [EMIDEC MRI and segmentation dataset description](https://www.emidec.com/dataset). The counts displayed in the product come from versioned local aggregate artifacts.

Each chapter has one primary **Continue** action and a quieter link to inspect its source view. The chapter controls work by click and keyboard, the current choice is exposed with `aria-pressed`, and focus moves to the new chapter heading when it changes. The evidence map stacks on narrow screens. Motion is removed when the user requests reduced motion. Browser visual and screen-reader review remain release tasks.

## Acceptance checks and next UX steps

1. Confirm the journey and all four links in a browser at desktop and narrow widths. Test mouse, touch, keyboard focus, 200% zoom, reduced motion and a screen reader. Correct any clipping, contrast or focus-order issues found.
2. Run short, unprompted sessions with at least five visitors who have not seen the product. Ask them to find an ECG record, find the MUSIC outcome counts, and explain whether the MRI model shows a measured outcome. Record completion, hesitation and wrong turns. Revise the flow until each task has an obvious next action.
3. At the end, ask each visitor: “Do these three datasets describe the same patients?”, “Which source contains ECG and later outcomes in the same people?”, and “Does this page predict a patient’s future?” Any incorrect answer is a release-blocking comprehension defect. Also ask them to describe QRS and LVEF in their own words after using the MUSIC help text.
4. Keep all counts derived from versioned aggregate artifacts; add a contract check for the journey if the artifact schemas change. Avoid hand-entered clinical numbers.
5. Add deeper individual workflows only where data rights and evidence support them. A future same-patient view requires a genuinely linked, authorized cohort; it must not join PTB-XL, MUSIC and EMIDEC IDs.
6. Consider a research protocol and reproducibility page as the final destination for expert visitors, with methods, source hashes and unresolved questions accessible from every chapter.
