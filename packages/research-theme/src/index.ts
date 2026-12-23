/** Research surfaces use semantic CSS variables; hosts own the selected theme. */
export type ResearchTheme = 'paper' | 'night' | 'host'

export const RESEARCH_THEME_ATTRIBUTE = 'data-research-theme' as const

export function isResearchTheme(value: unknown): value is ResearchTheme {
  return value === 'paper' || value === 'night' || value === 'host'
}

/** Set a theme on a document root or an embedded subtree. "host" inherits host tokens. */
export function applyResearchTheme(element: Pick<HTMLElement, 'setAttribute'>, theme: ResearchTheme): void {
  element.setAttribute(RESEARCH_THEME_ATTRIBUTE, theme)
}
