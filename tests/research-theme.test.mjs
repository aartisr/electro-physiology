import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { applyResearchTheme, isResearchTheme } from '../packages/research-theme/src/index.ts'

const css = readFileSync(new URL('../packages/research-theme/src/styles.css', import.meta.url), 'utf8')

function tokensFor(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`))
  assert.ok(match, `Missing ${selector} palette`)
  return Object.fromEntries([...match[1].matchAll(/(--research-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map((entry) => [entry[1], entry[2]]))
}

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map((channel) => parseInt(channel, 16) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

test('paper and night palettes keep core text and action pairs above 4.5:1', () => {
  for (const selector of ["[data-research-theme='paper']", "[data-research-theme='night']"]) {
    const tokens = tokensFor(selector)
    for (const [foreground, background] of [
      ['--research-ink', '--research-surface'],
      ['--research-muted', '--research-surface'],
      ['--research-on-accent', '--research-accent'],
    ]) {
      assert.ok(contrast(tokens[foreground], tokens[background]) >= 4.5, `${selector}: ${foreground} on ${background}`)
    }
  }
})

test('theme selection is explicit and host mode is accepted', () => {
  assert.equal(isResearchTheme('host'), true)
  assert.equal(isResearchTheme('unknown'), false)
  const attributes = new Map()
  applyResearchTheme({ setAttribute: (key, value) => attributes.set(key, value) }, 'night')
  assert.equal(attributes.get('data-research-theme'), 'night')
})
