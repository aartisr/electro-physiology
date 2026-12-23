# Evidence detours: keep the guided journey intact

**Implemented 2026-12-23.** The user-observed failure was specific: Step 1 offered “Explore ECG records,” but the destination looked like an unrelated research page. The visitor had to remember the chapter, find the journey again, and guess how to continue. The new interaction treats the destination as a **detour within the story**.

## Five reference sites and the design decision

These are selected examples, not an objective “top five” ranking. We reviewed their documented interaction patterns rather than copying branding.

| Site | Pattern supported by its published guidance | Decision here |
| --- | --- | --- |
| [GOV.UK Design System](https://design-system.service.gov.uk/components/back-link/) | A back link should restore the previous page in the state the user last saw; descriptive text helps in complex journeys. | “Back to this step” returns to the exact chapter, not the journey's beginning. |
| [NHS digital service manual](https://service-manual.nhs.uk/design-system/components/back-link) | Back links are appropriate in multi-page tasks but can distract on ordinary content pages. | The progress trail appears **only** when a visitor explicitly enters a research page from the guided journey. Direct research-page visits remain uncluttered. |
| [Our World in Data](https://ourworldindata.org/redesigning-our-interactive-data-visualizations) | A chart's selected configuration is represented in its URL, so a shared view preserves context. | The chapter and detour state live in the URL, making refresh, bookmarks and shared links reconstruct the same step. |
| [ClinicalTrials.gov](https://www.nlm.nih.gov/pubs/techbull/mj23/mj23_clinicaltrials_website.html) | Search and study-detail views support moving from an overview to deep information without losing the structure of the study. | The destination keeps its full research tools while a small evidence trail explains how it fits the broader question. |
| [Atlassian Design System](https://atlassian.design/components/progress-tracker/) | A progress tracker identifies the current step in a journey. | Four numbered markers show location; one current marker and one primary continuation action avoid a second navigation menu. |

[Nielsen Norman Group's research on task switching](https://www.nngroup.com/articles/serial-task-switching/) reinforces the need to show immediate location and a clear way to resume. We used that as a check on the wording and sticky behavior, not as a sixth site to imitate.

The [GOV.UK step-by-step pattern](https://design-system.service.gov.uk/patterns/step-by-step-navigation/) is especially close to this problem: it pairs a standalone journey with contextual navigation on content pages, and reports that users dislike being bounced repeatedly between step pages. Our trail keeps the continuation action on the detail page, while leaving the full story one click away. We did not copy its larger sidebar because the ECG explorer already needs room for records and waveforms.

## Interaction contract

1. The story has four URL-addressable stages: `ecg`, `mri`, `outcomes`, `next`. Changing chapters updates the story URL without a new history entry or scroll reset.
2. “Explore ECG records,” “Explore observed outcomes,” “Explore MRI cases,” and “Open the simulation lab” carry a `journey` query value to the destination. The destination validates that the value matches its own stage; a mismatched or arbitrary value does not show a false progress trail.
3. A compact, sticky evidence trail shows **step X of 4**, the current research source, what the visitor is inspecting, four progress markers, “Back to this step,” and one primary **Continue** action. Continue returns to the *next story chapter* rather than silently skipping to a different dataset. The final detour returns to the conclusion.
4. While a detour is active, the research pages' main navigation and in-app cross-links carry the corresponding journey stage as well. The trail is absent for people who start browsing a research page directly. It never claims that PTB-XL, MUSIC and EMIDEC describe the same people.
5. The URL is the source of truth for the detour. No patient information or research record is stored for this navigation. Narrow screens keep the current step and Continue visible while reducing the progress markers to compact numbers.

## Acceptance checks

- From Step 1, open ECG records, scroll to a case, and confirm that the trail remains visible; Continue opens Step 2 of the story. Repeat for EMIDEC, MUSIC and the lab.
- Refresh each detour and a bookmarked `/journey?step=...` URL. Confirm the same chapter and trail appear. Open an ordinary `/` or `/music` URL and confirm no trail appears.
- Use keyboard and screen reader navigation to check the labeled progress region, current-step marker, focus after continuing, and descriptive action names. At 200% zoom and mobile widths, check that the sticky trail does not cover the active research control.
- Test with new visitors: after opening an ECG case, ask where they are in the journey and how to resume. Treat uncertainty as a design defect. Browser visual and real-user testing are still required before claiming high usability.
