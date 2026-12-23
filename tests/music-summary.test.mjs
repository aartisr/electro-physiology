import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'

const summary = JSON.parse(readFileSync(new URL('../docs/artifacts/music-metadata-feasibility.json', import.meta.url), 'utf8'))

test('MUSIC public aggregate reconciles cause and exit codes without person-level rows', () => {
  const causes = summary.sourceOutcomeCodes
  const exits = summary.sourceStudyExitCodes
  assert.equal(summary.sourcePatients, causes.participants)
  assert.equal(causes.suddenCardiacDeathCode3 + causes.pumpFailureDeathCodes6Or7 + causes.nonCardiacDeathCode1, exits.deathCode3)
  assert.equal(causes.noDeathCauseCode0, exits.blank + exits.lostToFollowUpCode1 + exits.transplantCode2)
  assert.equal(summary.baselineCompleteOutcomeCodes.participants, summary.baselineCompletePatients)
  assert.equal(Object.values(summary.exploratoryBaselineStrata.joint).reduce((n, row) => n + row.participants, 0), summary.sourcePatients - summary.exploratoryBaselineStrata.lvef.missing.participants)
  assert.doesNotMatch(JSON.stringify(summary), /"patientId"|"Patient ID"/)
})
