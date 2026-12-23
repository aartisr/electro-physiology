# Research theme system: evidence, design and reuse

**Status: 2026-12-23.** This is a comparative design review and the implementation contract for `@aartisr/research-theme`. The five sites below are deliberately chosen exemplars of research communication, clinical study navigation and data provenance. They are **not** an objective ranking or a claim that this app matches their usability. Their visual assets and brand styles were not copied.

## Five reference websites

| Website | Useful pattern observed | Decision in this repo |
| --- | --- | --- |
| [Our World in Data](https://ourworldindata.org/redesigning-our-interactive-data-visualizations) | Sources are visible by charts, with deeper data detail available on demand; controls are grouped by the question they answer. | Keep source links close to cohort results and reveal detailed methods only when a reader asks. Use restrained color so a count is more prominent than decoration. |
| [PhysioNet](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) | Dataset version, citation, license, access policy and file details sit with the research record. | Preserve source version and rights next to MUSIC and other dataset views. Theme changes never change evidence labels or provenance. |
| [ClinicalTrials.gov](https://clinicaltrials.gov/study-basics/how-to-read-study-record) | Study records expose primary outcomes, time frames, results and record history in a predictable structure. | Use stable labels for “measured,” “observed,” “modeled,” and “unknown.” Keep outcome counts separate from causal or prognostic claims. |
| [EMBL-EBI BioStudies](https://www.ebi.ac.uk/biostudies/about) | One study record organizes metadata, files and links to related repositories around a persistent accession. | Keep a clear route from each research view to its source and reproducibility artifact. Do not imply that an ID from another cohort represents the same person. |
| [Nature Portfolio](https://www.nature.com/articles/s44159-024-00292-2) | Research figures should convey patterns; text-heavy lists work better as structured text or tables. | Keep the guided journey conceptual, and use tables for outcome counts and definitions. Decorative graphics must never resemble measured patient signals. |

### What the comparison changes

**Our World in Data:** Its [data-visualization redesign](https://ourworldindata.org/redesigning-our-interactive-data-visualizations) makes source information visible with a path to deeper detail. That is more useful here than copying a dense analytics dashboard. The first screen of a patient-facing research view should answer one question; source, cohort and methods remain easy to open. We keep the exploratory table because it carries actual counts, while the guided journey reveals one finding at a time.

**PhysioNet:** The [MUSIC record](https://physionet.org/content/music-sudden-cardiac-death/1.0.1/) presents a versioned dataset with access and license information, file structure and citations. That provenance is part of the research interface, not small-print decoration. The theme uses quiet surfaces so source and evidence-boundary labels can remain visible. We do not borrow PhysioNet's branding or imply its hosting validates our analysis.

**ClinicalTrials.gov:** The [study-record guide](https://clinicaltrials.gov/study-basics/how-to-read-study-record) distinguishes outcome measures and their time frames from general study description, and offers a researcher-oriented view. We translate that discipline into repeated “measured / observed / modeled / unknown” language. A dramatic color treatment must never make an unadjusted count look like a treatment effect or a prediction.

**EMBL-EBI BioStudies:** Its [study-centered organization](https://www.ebi.ac.uk/biostudies/about) brings data outputs and external links together under one record. We mirror the conceptual structure by keeping dataset-specific views distinct and linking to their source and artifact. We deliberately avoid a unified “patient card” across PTB-XL, MUSIC and EMIDEC because no cross-cohort patient link exists.

**Nature Portfolio:** Its [figure editorial](https://www.nature.com/articles/s44159-024-00292-2) argues for figures that clarify patterns and tables when words or definitions are the content. We use the large conceptual graphic only in the journey's opening, and hide it on narrow screens where it would delay the first action. Cohort counts and measurement explanations stay in text and tables so they can be read, cited and checked.

These sources support **information-design decisions**, not a claim that a light or dark palette was clinically validated. The Paper/Night colors are our implementation and require direct user testing in this product.

Accessibility baseline: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) informed the core 4.5:1 text/action color-pair contract, focus indicators and touch target checks. Automated contrast checks cover the package's primary pairs; they do not prove whole-page conformance.

## Theme choice

The default **Paper** theme uses a light canvas and dark text for long-form reading and tables. **Night** uses a dark canvas and restrained teal accents for lower-light work, especially the simulation lab. Both use the same spacing, information hierarchy and status wording. Amber marks a caution or research boundary; hue alone never distinguishes observed data from simulation.

All theme choices and shared semantic colors live in `packages/research-theme/src/styles.css`. Research views consume tokens such as `--research-canvas`, `--research-surface`, `--research-ink`, `--research-muted`, `--research-line`, `--research-accent`, `--research-on-accent`, `--research-hero`, `--research-caution` and `--research-highlight`. The package has no runtime dependencies. An app selects a theme with `data-research-theme="paper"` or `"night"` on its root or an embedding wrapper. This app's header toggle remembers the selection in local storage across routes. A host can instead set `data-research-theme="host"` and provide its selected palette through the semantic variables. Host variables cascade into the EP workspace; the package does not mutate a host's global Tailwind colors.

The EP React package imports the shared stylesheet, maps its existing Tailwind neutral, teal and status-text utilities to semantic tokens **inside `.ep-workspace` only**, and accepts an optional `theme` prop for a local override. Omitting the prop inherits the ancestor's selected theme. The live waveform and 3D canvases remain dark instrument surfaces in both modes, with their own light text palette; surrounding controls follow the selected theme. An embedding application controls the selection; the EP widget does not add a second conflicting switch.

## Use from another repo

Publish `@aartisr/research-theme` and `@aartisr/ep-react` as immutable versions to the corporate registry after the package-release gate. Install them only from that registry. A host with an existing light/dark setting can map its current selection directly:

```tsx
import '@aartisr/research-theme/styles.css'
import { EpLabWorkspace } from '@aartisr/ep-react'
import '@aartisr/ep-react/styles.css'

export function EpPanel({ selectedTheme }: { selectedTheme: 'light' | 'dark' }) {
  return <section data-research-theme={selectedTheme === 'dark' ? 'night' : 'paper'}>
    <EpLabWorkspace compact />
  </section>
}
```

For a branded theme, set `data-research-theme="host"` and define the semantic variables on that wrapper. The host's selected values remain the source of truth. A theme change updates the embedded EP view through CSS inheritance without restarting simulations or changing research data.

**biodigital-cmr status:** its current app shell is dark and still uses duplicate local EP code; it does not yet consume the released package or expose a reusable light/dark selection. During the planned consumer cutover, place the packaged `EpLabWorkspace` in the host-selected wrapper above. Do not create a relative filesystem dependency between repositories. The same adapter works for a future `biodigital-cme` repo if that is the intended host.

## Checks and remaining work

- The palette contract test checks ink, muted text and action foregrounds against their surfaces at ≥4.5:1 in both built-in themes. TypeScript, package build, app build and current tests must pass through the corporate-registry lockfile.
- Inspect Paper and Night on all routes at desktop and narrow widths, with keyboard focus, 200% zoom, reduced motion and a screen reader. Pay special attention to the dense EP lab; waveform/3D imagery and some data-specific colors intentionally remain local rather than semantic theme tokens.
- Audit every remaining hard-coded research-page color. Convert any color that communicates layout or state into a semantic token; retain data/clinical status hues only when a text label carries the same meaning. Validate custom host palettes with the same contrast checks before release.
- After the BD-CMR package cutover, test its actual selected theme in both modes and confirm the EP workspace inherits it without altering unrelated BD-CMR components. A local package build alone does not establish that consumer integration.
