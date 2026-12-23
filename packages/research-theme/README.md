# @aartisr/research-theme

Reusable semantic color tokens for research interfaces and the EP workspace. Import `@aartisr/research-theme/styles.css` once, then select `paper` or `night` on the app root with `data-research-theme`. `host` inherits CSS variables from an embedding application. The package has no runtime dependencies or global JavaScript state.

```tsx
import '@aartisr/research-theme/styles.css'
import { EpLabWorkspace } from '@aartisr/ep-react'
import '@aartisr/ep-react/styles.css'

export function HostPanel({ selectedTheme }: { selectedTheme: 'paper' | 'night' }) {
  return <section data-research-theme={selectedTheme}>
    <EpLabWorkspace />
  </section>
}
```

For a branded host theme, set `data-research-theme="host"` and provide `--research-canvas`, `--research-surface`, `--research-ink`, `--research-muted`, `--research-line`, `--research-accent`, `--research-on-accent` and the other tokens in `src/styles.css` on the same element. If the host changes its selected theme, update the attribute or variables; the embedded workspace updates without a reload. If the host already sets these variables on an ancestor, the EP workspace inherits them automatically.
