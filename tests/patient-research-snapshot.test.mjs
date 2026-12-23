import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const summary = JSON.parse(readFileSync(new URL('../public/research/ptbxl-summary.json', import.meta.url)))
const records = JSON.parse(readFileSync(new URL('../public/research/ptbxl-records.json', import.meta.url)))
const baseline = JSON.parse(readFileSync(new URL('../public/research/ptbxl-diagnostic-baseline.json', import.meta.url)))

test('published research snapshot is complete and keeps each patient in one evaluation fold', () => {
  assert.equal(records.length, summary.records)
  assert.equal(records.length, 21799)
  const folds = new Map()
  for (const record of records) {
    if (folds.has(record.patient)) assert.equal(folds.get(record.patient), record.fold)
    else folds.set(record.patient, record.fold)
    assert.ok(record.fold >= 1 && record.fold <= 10)
  }
  assert.equal(folds.size, summary.patients)
  assert.equal(folds.size, 18869)
})

test('published snapshot contains measurements and context without raw or longitudinal fields', () => {
  const allowed = ['ageBand', 'classes', 'fold', 'heartRate', 'id', 'pacemakerFlag', 'patient', 'qrs12', 'qrsPercentile', 'qrsUni', 'qtcBazett', 'qualityFlag', 'sex']
  for (const record of records) assert.deepEqual(Object.keys(record).sort(), allowed)
  assert.match(summary.purpose, /no future clinical outcomes/i)
  assert.equal(summary.exploratoryComparison.normMedianMs, 90)
  assert.equal(summary.exploratoryComparison.miMedianMs, 94)
  assert.equal(summary.exploratoryComparison.foldSensitivity.test.differenceMs, 0)
})

test('published diagnostic scores are patient-separated and describe current labels only', () => {
  const byId = new Map(records.map((record) => [String(record.id), record]))
  assert.equal(Object.keys(baseline.testScores).length, baseline.test.n)
  for (const [id, score] of Object.entries(baseline.testScores)) {
    assert.equal(byId.get(id)?.fold, 10)
    assert.ok(score >= 0 && score <= 1)
  }
  assert.match(baseline.target, /no future event/i)
  assert.ok(baseline.testAucBootstrap95[0] <= baseline.test.auc)
  assert.ok(baseline.test.auc <= baseline.testAucBootstrap95[1])
  assert.ok(baseline.testAblations.qrs12OnlyAuc < baseline.test.auc)
  const flow = baseline.selectionFlow
  assert.equal(flow.sourceEcgs, records.length)
  assert.equal(flow.firstEcgPerPatientWithBinaryLabel - flow.binaryPatientsExcludedForAnyMissingPredictor, flow.analyzedPatients)
  assert.equal(flow.analyzedPatients, flow.analyzedBySplit.training.patients + flow.analyzedBySplit.validation.patients + flow.analyzedBySplit.test.patients)
  assert.equal(flow.analyzedBySplit.test.patients, baseline.test.n)
})
