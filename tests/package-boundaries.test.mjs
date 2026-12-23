import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.resolve(import.meta.dirname, '..')

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? sourceFiles(file) : /\.tsx?$/.test(file) ? [file] : []
  })
}

test('published EP source has no sibling repository imports', () => {
  for (const file of sourceFiles(path.join(root, 'packages'))) {
    const source = readFileSync(file, 'utf8')
    assert.doesNotMatch(source, /from\s*['"][^'"]*(?:biodigital-cmr|\.\.\/\.\.\/\.\.\/\.\.\/)/, file)
  }
})

test('research scripts consume repo-owned core source, not BD-CMR source', () => {
  for (const file of sourceFiles(path.join(root, 'scripts'))) {
    const source = readFileSync(file, 'utf8')
    assert.doesNotMatch(source, /src\/services\/(?:ep|miResearch)|biodigital-cmr/, file)
  }
})

test('package manifests expose separate core and UI entries', () => {
  const core = JSON.parse(readFileSync(path.join(root, 'packages/core/package.json'), 'utf8'))
  const react = JSON.parse(readFileSync(path.join(root, 'packages/react/package.json'), 'utf8'))
  assert.ok(core.exports['./research'])
  assert.ok(react.exports['./styles.css'])
  assert.equal(core.dependencies?.react, undefined)
  assert.equal(react.dependencies['@aartisr/ep-core'], core.version)
})
