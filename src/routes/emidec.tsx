import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { parseEmidecCaseCsv, type EmidecCaseRow } from '../research/emidecCases'
import { ResearchThemeToggle } from '../components/ResearchThemeToggle'
import { JourneyTrail } from '../components/JourneyTrail'
import { detailSearch } from '../research/journeyFlow'

export const Route = createFileRoute('/emidec')({ validateSearch: (search) => detailSearch(search, 'mri'), component: EmidecCases })

function EmidecCases() {
  const { journey } = Route.useSearch()
  const [cases, setCases] = useState<EmidecCaseRow[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const selected = cases.find((row) => row.caseId === selectedId) ?? cases[0]

  async function readFile(file: File | undefined) {
    if (!file) return
    try {
      const parsed = parseEmidecCaseCsv(await file.text())
      setCases(parsed)
      setSelectedId(parsed[0].caseId)
      setError('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not read case file.'); setCases([]) }
  }

  return <main className="research-page"><header className="research-header"><Link to="/" search={{ journey: journey ? 'ecg' : undefined }} className="brand">E<span>·</span>P <small>research</small></Link><nav aria-label="Primary navigation"><Link to="/journey" search={{ step: journey ? 'mri' : undefined }}>Guided journey</Link><Link to="/" search={{ journey: journey ? 'ecg' : undefined }}>ECG records</Link><span className="nav-active">MRI cases</span><Link to="/music" search={{ journey: journey ? 'outcomes' : undefined }}>Observed outcomes</Link><Link to="/lab" search={{ journey: journey ? 'next' : undefined }}>Simulation lab</Link></nav><ResearchThemeToggle /></header>
    {journey === 'mri' && <JourneyTrail stage="mri" />}
    <section className="mri-hero"><p className="section-kicker">EMIDEC · local MRI analysis</p><h1>See the tissue.<br /><em>Separate it from the model.</em></h1><p>The EMIDEC scans and segmentation masks come from real patients. The conduction timing below is a model run on those masks, not an observed ECG or a clinical outcome.</p><a href="https://www.emidec.com/dataset">EMIDEC source and terms ↗</a></section>
    <section className="mri-section"><div className="section-heading"><div><p className="section-kicker">Private by design</p><h2>Open your local case results</h2></div><p>Select <code>artifacts/generated/ep-emidec-benchmark-cases.csv</code> after running <code>npm run benchmark:ep-emidec</code>. The file is read in your browser and is never uploaded.</p></div><label className="file-drop">Choose EMIDEC case CSV<input type="file" accept=".csv,text/csv" onChange={(event) => void readFile(event.target.files?.[0])} /></label>{error && <p className="load-state" role="alert">{error}</p>}
      {cases.length > 0 && <div className="mri-grid"><div className="record-list"><div className="list-head"><strong>{cases.length} MRI cases</strong><span>local only</span></div><div className="mri-case-list">{cases.map((row) => <button className={`record-row ${selected?.caseId === row.caseId ? 'selected' : ''}`} key={row.caseId} onClick={() => setSelectedId(row.caseId)}><span><strong>Case {row.caseId}</strong><small>{row.cohort.toLowerCase()}</small></span><span className="row-right"><b>{row.noReflowVoxels.toLocaleString()}</b><small>no-reflow voxels</small></span></button>)}</div></div><div className="record-detail"><p className="section-kicker">Observed mask · modeled response</p><h3>Case {selected.caseId}</h3><div className="observed-grid"><div><span>Observed myocardium mask</span><b>{selected.myocardiumVoxels.toLocaleString()} voxels</b></div><div><span>Observed infarct mask</span><b>{selected.infarctVoxels.toLocaleString()} voxels</b></div><div><span>Observed no-reflow mask</span><b>{selected.noReflowVoxels.toLocaleString()} voxels</b></div><div><span>Modeled narrow channels</span><b>{selected.polarNarrowChannels} cells</b></div></div><div className="quality-note"><b>Modeled activation-time change</b><p>Rim pacing, jointly reached healthy tissue: {selected.polarRimCommonHealthyDeltaTatMs === null ? 'undefined (no joint capture)' : `${selected.polarRimCommonHealthyDeltaTatMs} ms`}. Remote pacing: {selected.polarRemoteCommonHealthyDeltaTatMs === null ? 'undefined (no joint capture)' : `${selected.polarRemoteCommonHealthyDeltaTatMs} ms`}. {selected.polarRimLostReachabilityCells !== null && `Healthy cells losing reachability: ${selected.polarRimLostReachabilityCells} rim, ${selected.polarRemoteLostReachabilityCells} remote. `}These are comparisons between two model conditions on this case’s MRI segmentation; they are not measured patient outcomes.</p></div><p className="detail-footnote">A useful next validation study would compare this case’s model with a matched measured ECG and prospectively observed outcome. EMIDEC and PTB-XL contain different patients, so their case IDs cannot be joined.</p></div></div>}
    </section><footer className="research-footer">EMIDEC · CC BY-NC-SA 4.0 · non-commercial scientific research terms · local file only.</footer></main>
}
