import assert from 'node:assert/strict'
import test from 'node:test'
import { parseEmidecCaseCsv } from '../src/research/emidecCases'

const csv = [
  'caseId,cohort,myocardiumVoxels,infarctVoxels,noReflowVoxels,polarNarrowChannels,polarRimCommonHealthyDeltaTatMs,polarRemoteCommonHealthyDeltaTatMs,polarRimLostReachabilityCells,polarRemoteLostReachabilityCells',
  'P009,PATHOLOGICAL,500,20,4,2,,0,12,0',
].join('\n')

test('undefined paired timing stays undefined while lost capture remains visible', () => {
  const [row] = parseEmidecCaseCsv(csv)
  assert.equal(row.polarRimCommonHealthyDeltaTatMs, null)
  assert.equal(row.polarRemoteCommonHealthyDeltaTatMs, 0)
  assert.equal(row.polarRimLostReachabilityCells, 12)
})

test('invalid numeric fields and duplicate cases are rejected', () => {
  assert.throws(() => parseEmidecCaseCsv(csv.replace('500,20', ',20')), /Invalid myocardiumVoxels/)
  assert.throws(() => parseEmidecCaseCsv(`${csv}\n${csv.split('\n')[1]}`), /duplicate case IDs/)
})
