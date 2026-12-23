import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (path) => readFileSync(resolve(root, path), 'utf8')
const npmrc = read('.npmrc')
const expectedRegistry = 'https://registry.npmjs.org/'
if (!npmrc.split(/\r?\n/).includes(`registry=${expectedRegistry}`) ||
    !npmrc.split(/\r?\n/).includes(`@aartisr:registry=${expectedRegistry}`)) {
  throw new Error('Project npm configuration must use public npm for all scopes.')
}

const lock = JSON.parse(read('package-lock.json'))
const packageFiles = Object.entries(lock.packages)
let publicPackages = 0
for (const [name, entry] of packageFiles) {
  if (!entry.resolved?.startsWith('https:')) continue
  const url = new URL(entry.resolved)
  if (url.origin !== 'https://registry.npmjs.org') {
    throw new Error(`Non-public dependency URL in lockfile: ${name}`)
  }
  publicPackages++
}
if (publicPackages === 0) throw new Error('No public package URLs found in lockfile.')

for (const [name, expected] of [
  ['ep-core', 'packages/core'],
  ['ep-react', 'packages/react'],
  ['research-theme', 'packages/research-theme'],
]) {
  const entry = lock.packages[`node_modules/@aartisr/${name}`]
  if (entry?.resolved !== expected || !entry.link) {
    throw new Error(`First-party workspace must stay local: ${name}`)
  }
}
console.log(`Public deployment check passed: ${publicPackages} public packages and 3 local workspaces.`)
