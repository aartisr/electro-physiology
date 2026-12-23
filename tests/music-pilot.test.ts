import assert from 'node:assert/strict'
import test from 'node:test'
import { musicOutcomeLabel, parseMusicPilotManifest, type MusicPilotCase } from '../src/research/musicPilot'

const example = (index: number): MusicPilotCase => ({
  patientId: `P${String(index + 1).padStart(4, '0')}`,
  age: 64, qrsMs: 120, lvefPct: 35, followUpDays: 730,
  causeOfDeathCode: '0', studyExitCode: '',
})

test('local MUSIC examples distinguish observed death, transplant, loss and no death code', () => {
  const cases = Array.from({ length: 10 }, (_, index) => example(index))
  cases[0] = { ...cases[0], causeOfDeathCode: '3', studyExitCode: '3' }
  cases[1] = { ...cases[1], causeOfDeathCode: '0', studyExitCode: '2' }
  cases[2] = { ...cases[2], causeOfDeathCode: '0', studyExitCode: '1' }
  const parsed = parseMusicPilotManifest(JSON.stringify({ schemaVersion: 'ep-ten-patient-pilot/v1', cohorts: { music: { cases } } }))
  assert.equal(musicOutcomeLabel(parsed[0]), 'Recorded sudden cardiac death')
  assert.match(musicOutcomeLabel(parsed[1]), /Transplant/)
  assert.match(musicOutcomeLabel(parsed[2]), /Lost to follow-up/)
  assert.match(musicOutcomeLabel(parsed[3]), /No death recorded/)
})

test('MUSIC pilot rejects inconsistent outcome/exit codes', () => {
  const cases = Array.from({ length: 10 }, (_, index) => example(index))
  cases[0] = { ...cases[0], causeOfDeathCode: '3', studyExitCode: '1' }
  assert.throws(() => parseMusicPilotManifest(JSON.stringify({ schemaVersion: 'ep-ten-patient-pilot/v1', cohorts: { music: { cases } } })), /invalid or inconsistent/)
})
