import { applyResearchTheme } from '@aartisr/research-theme'

const storageKey = 'electro-physiology-research-theme'

export function ResearchThemeToggle() {
  function toggle() {
    const next = document.documentElement.getAttribute('data-research-theme') === 'night' ? 'paper' : 'night'
    applyResearchTheme(document.documentElement, next)
    try { window.localStorage.setItem(storageKey, next) } catch { /* Session-only selection is fine. */ }
  }

  return <button type="button" className="research-theme-toggle" onClick={toggle} aria-label="Switch between Paper and Night research themes" title="Switch between Paper and Night research themes"><span aria-hidden="true">◐</span><span className="theme-switch-paper">Night</span><span className="theme-switch-night">Paper</span></button>
}
