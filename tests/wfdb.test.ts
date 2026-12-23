import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePtbxlWfdb } from '../src/research/wfdb'

const header = ['00001_lr 12 100 2', ...['I', 'II', 'III', 'AVR', 'AVL', 'AVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'].map((lead) => `00001_lr.dat 16 1000.0(0)/mV 16 0 0 0 0 ${lead}`)].join('\n')

test('PTB-XL WFDB parser decodes sample-interleaved lead data in mV', () => {
  const bytes = new ArrayBuffer(2 * 12 * 2)
  const view = new DataView(bytes)
  view.setInt16(2, 500, true) // lead II, sample 0
  view.setInt16(26, -250, true) // lead II, sample 1
  const record = parsePtbxlWfdb(header, bytes, '00001_lr')
  assert.equal(record.sampleRateHz, 100)
  assert.equal(record.leads.length, 12)
  assert.deepEqual(record.leads[1].valuesMv, [0.5, -0.25])
})

test('PTB-XL WFDB parser rejects a mismatched patient record and truncated data', () => {
  assert.throws(() => parsePtbxlWfdb(header, new ArrayBuffer(48), '00002_lr'), /does not match/)
  assert.throws(() => parsePtbxlWfdb(header, new ArrayBuffer(2), '00001_lr'), /shorter/)
})
