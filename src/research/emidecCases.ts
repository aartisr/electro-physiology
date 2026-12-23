export interface EmidecCaseRow {
  caseId: string
  cohort: string
  myocardiumVoxels: number
  infarctVoxels: number
  noReflowVoxels: number
  polarNarrowChannels: number
  polarRimCommonHealthyDeltaTatMs: number | null
  polarRemoteCommonHealthyDeltaTatMs: number | null
  polarRimLostReachabilityCells: number | null
  polarRemoteLostReachabilityCells: number | null
}

const required = ['caseId', 'cohort', 'myocardiumVoxels', 'infarctVoxels', 'noReflowVoxels', 'polarNarrowChannels', 'polarRimCommonHealthyDeltaTatMs', 'polarRemoteCommonHealthyDeltaTatMs']

export function parseEmidecCaseCsv(csv: string): EmidecCaseRow[] {
  const lines = csv.trim().split(/\r?\n/)
  const headers = lines.shift()?.split(',') ?? []
  if (required.some((column) => !headers.includes(column))) throw new Error('This is not an EMIDEC benchmark case CSV from this repository.')
  const index = (column: string) => headers.indexOf(column)
  const parsed = lines.map((line) => {
    const cells = line.split(',')
    const value = (column: string): number => {
      const raw = cells[index(column)]
      if (raw === undefined || raw.trim() === '' || !Number.isFinite(Number(raw))) throw new Error(`Invalid ${column} value in case CSV.`)
      return Number(raw)
    }
    const optional = (column: string): number | null => {
      const position = index(column)
      if (position < 0 || cells[position]?.trim() === '') return null
      return value(column)
    }
    return {
      caseId: cells[index('caseId')], cohort: cells[index('cohort')],
      myocardiumVoxels: value('myocardiumVoxels'), infarctVoxels: value('infarctVoxels'),
      noReflowVoxels: value('noReflowVoxels'), polarNarrowChannels: value('polarNarrowChannels'),
      polarRimCommonHealthyDeltaTatMs: optional('polarRimCommonHealthyDeltaTatMs'),
      polarRemoteCommonHealthyDeltaTatMs: optional('polarRemoteCommonHealthyDeltaTatMs'),
      polarRimLostReachabilityCells: optional('polarRimLostReachabilityCells'),
      polarRemoteLostReachabilityCells: optional('polarRemoteLostReachabilityCells'),
    }
  })
  if (!parsed.length || parsed.some((row) => !/^([NP]\d{3})$/.test(row.caseId))) throw new Error('The file contains missing or invalid case rows.')
  if (new Set(parsed.map((row) => row.caseId)).size !== parsed.length) throw new Error('The file contains duplicate case IDs.')
  return parsed
}
