import { useMemo, useState } from 'react'
import { parsePtbxlWfdb, type WaveformRecord } from '../research/wfdb'

export function LocalWaveform({ ecgId }: { ecgId: number }) {
  const [waveform, setWaveform] = useState<WaveformRecord | null>(null)
  const [error, setError] = useState('')
  const [leadName, setLeadName] = useState('II')
  const [startSecond, setStartSecond] = useState(0)
  const base = String(ecgId).padStart(5, '0') + '_lr'
  const folder = String(Math.floor(ecgId / 1000) * 1000).padStart(5, '0')
  const lead = waveform?.leads.find((item) => item.name.toUpperCase() === leadName.toUpperCase()) ?? waveform?.leads[1]
  const chart = useMemo(() => {
    if (!waveform || !lead) return null
    const start = startSecond * waveform.sampleRateHz
    const values = lead.valuesMv.slice(start, start + waveform.sampleRateHz * 3)
    const range = Math.max(.25, Math.ceil(Math.max(...values.map(Math.abs)) * 2) / 2)
    const path = values.map((value, index) => `${index ? 'L' : 'M'}${(index / (values.length - 1) * 700).toFixed(2)},${(100 - value / range * 85).toFixed(2)}`).join(' ')
    return { path, range }
  }, [waveform, lead, startSecond])

  async function openFiles(list: FileList | null) {
    if (!list) return
    try {
      const files = Array.from(list)
      const header = files.find((file) => file.name === `${base}.hea`)
      const data = files.find((file) => file.name === `${base}.dat`)
      if (!header || !data) throw new Error(`Choose both ${base}.hea and ${base}.dat for this ECG.`)
      setWaveform(parsePtbxlWfdb(await header.text(), await data.arrayBuffer(), base))
      setLeadName('II')
      setStartSecond(0)
      setError('')
    } catch (reason) { setWaveform(null); setError(reason instanceof Error ? reason.message : 'Unable to read waveform.') }
  }

  return <div className="waveform-panel"><div className="waveform-heading"><div><b>Observed 12-lead waveform</b><p>Optional local file view · nothing is uploaded</p></div>{waveform && <label>Lead <select value={leadName} onChange={(event) => setLeadName(event.target.value)}>{waveform.leads.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>}</div>
    <p className="waveform-path">Select <code>data/ptb-xl/1.0.3/records100/{folder}/{base}.hea</code> and <code>{base}.dat</code> together.</p><input type="file" accept=".hea,.dat" multiple onChange={(event) => void openFiles(event.target.files)} aria-label="Choose local PTB-XL header and waveform files" />
    {error && <p className="waveform-error" role="alert">{error}</p>}
    {chart && waveform && <><svg className="ecg-chart" viewBox="0 0 700 200" role="img" aria-label={`Observed ${leadName} ECG waveform from ${startSecond} to ${startSecond + 3} seconds`} preserveAspectRatio="none"><defs><pattern id={`grid-${ecgId}`} width="35" height="20" patternUnits="userSpaceOnUse"><path d="M 35 0 L 0 0 0 20" fill="none" stroke="#dce9e9" strokeWidth="1" /></pattern></defs><rect width="700" height="200" fill={`url(#grid-${ecgId})`} /><path d="M0 100 H700" stroke="#a4babc" strokeWidth="1" /><path d={chart.path} fill="none" stroke="#087d87" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg><div className="waveform-controls"><label>Time window <input type="range" min="0" max={Math.max(0, Math.floor(waveform.sampleCount / waveform.sampleRateHz) - 3)} value={startSecond} onChange={(event) => setStartSecond(Number(event.target.value))} /></label><span>{startSecond}–{startSecond + 3} s · 100 Hz · ±{chart.range} mV</span></div></>}
  </div>
}
