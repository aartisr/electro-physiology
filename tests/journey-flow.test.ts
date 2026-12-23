import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detailSearch, nextStage, stageIndex, storySearch } from '../src/research/journeyFlow'

test('story steps survive a route change and invalid values fall back safely', () => {
  assert.equal(storySearch({ step: 'outcomes' }).step, 'outcomes')
  assert.equal(stageIndex(storySearch({ step: 'outcomes' }).step), 2)
  assert.equal(stageIndex(storySearch({ step: '../music' }).step), 0)
})

test('a detail page only shows the trail for its own journey step', () => {
  assert.equal(detailSearch({ journey: 'ecg' }, 'ecg').journey, 'ecg')
  assert.equal(detailSearch({ journey: 'mri' }, 'ecg').journey, undefined)
  assert.equal(detailSearch({}, 'ecg').journey, undefined)
  assert.equal(nextStage('ecg'), 'mri')
  assert.equal(nextStage('mri'), 'outcomes')
  assert.equal(nextStage('outcomes'), 'next')
  assert.equal(nextStage('next'), null)
})
