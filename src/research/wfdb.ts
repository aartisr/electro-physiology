export interface WaveformLead { name: string; valuesMv: number[] }
export interface WaveformRecord { sampleRateHz: number; sampleCount: number; leads: WaveformLead[] }

/** Read the 16-bit, sample-interleaved WFDB format used by PTB-XL records100. */
export function parsePtbxlWfdb(header: string, bytes: ArrayBuffer, expectedName: string): WaveformRecord {
  const lines = header.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  const [name, signalCountText, sampleRateText, sampleCountText] = (lines[0] ?? '').split(/\s+/)
  const signalCount = Number(signalCountText)
  const sampleRateHz = Number(sampleRateText)
  const sampleCount = Number(sampleCountText)
  if (name !== expectedName) throw new Error(`Header record ${name || '(missing)'} does not match selected ECG ${expectedName}.`)
  if (signalCount !== 12 || sampleRateHz !== 100 || !Number.isInteger(sampleCount) || sampleCount < 1) {
    throw new Error('Expected a 12-lead PTB-XL records100 header at 100 Hz.')
  }
  if (lines.length < 13) throw new Error('WFDB header is missing lead definitions.')
  const definitions = lines.slice(1, 13).map((line) => {
    const fields = line.split(/\s+/)
    const match = /^([\d.]+)\((-?\d+)\)\/mV$/.exec(fields[2] ?? '')
    if (fields[0] !== `${expectedName}.dat` || fields[1] !== '16' || !match) throw new Error('Unsupported WFDB format, gain or data filename.')
    const gain = Number(match[1])
    if (!(gain > 0)) throw new Error('Invalid WFDB gain.')
    return { gain, baseline: Number(match[2]), name: fields.at(-1) ?? '' }
  })
  if (bytes.byteLength < sampleCount * signalCount * 2) throw new Error('WFDB data file is shorter than its header declares.')
  const view = new DataView(bytes)
  const leads: WaveformLead[] = definitions.map((definition) => ({ name: definition.name, valuesMv: new Array<number>(sampleCount) }))
  for (let sample = 0; sample < sampleCount; sample += 1) {
    for (let lead = 0; lead < signalCount; lead += 1) {
      const raw = view.getInt16((sample * signalCount + lead) * 2, true)
      leads[lead].valuesMv[sample] = (raw - definitions[lead].baseline) / definitions[lead].gain
    }
  }
  return { sampleRateHz, sampleCount, leads }
}
