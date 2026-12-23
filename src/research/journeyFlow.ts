export const journeyStages = ['ecg', 'mri', 'outcomes', 'next'] as const
export type JourneyStage = typeof journeyStages[number]

export function isJourneyStage(value: unknown): value is JourneyStage {
  return journeyStages.some((stage) => stage === value)
}

export function storySearch(search: Record<string, unknown>): { step?: JourneyStage } {
  return { step: isJourneyStage(search.step) ? search.step : undefined }
}

export function detailSearch(search: Record<string, unknown>, expected: JourneyStage): { journey?: JourneyStage } {
  return { journey: search.journey === expected ? expected : undefined }
}

export function stageIndex(stage: unknown): number {
  return isJourneyStage(stage) ? journeyStages.indexOf(stage) : 0
}

export function nextStage(stage: JourneyStage): JourneyStage | null {
  const index = stageIndex(stage)
  return journeyStages[index + 1] ?? null
}
