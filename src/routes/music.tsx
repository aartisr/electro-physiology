import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import summary from '../../docs/artifacts/music-metadata-feasibility.json'
import { musicOutcomeLabel, parseMusicPilotManifest, type MusicPilotCase } from '../research/musicPilot'
import { ResearchThemeToggle } from '../components/ResearchThemeToggle'
import { JourneyTrail } from '../components/JourneyTrail'
import { detailSearch } from '../research/journeyFlow'

export const Route = createFileRoute('/music')({ validateSearch: (search) => detailSearch(search, 'outcomes'), component: MusicResearch })

const groups = [
  { key: 'qrsUnder120_lvefUnder35', qrs: 'Under 120 ms', lvef: 'Under 35%' },
  { key: 'qrsUnder120_lvefAtLeast35', qrs: 'Under 120 ms', lvef: '35% or higher' },
  { key: 'qrsAtLeast120_lvefUnder35', qrs: '120 ms or longer', lvef: 'Under 35%' },
  { key: 'qrsAtLeast120_lvefAtLeast35', qrs: '120 ms or longer', lvef: '35% or higher' },
] as const

const metricExplanations = {
  qrs: 'QRS duration is the time the electrical signal takes to spread through the heart’s lower chambers. It is measured on an ECG in milliseconds (ms). A wider QRS means that electrical activation takes longer; it does not by itself predict what will happen to a person.',
  lvef: 'Left ventricular ejection fraction (LVEF) is the percentage of blood in the heart’s main pumping chamber that leaves with each beat. For example, 35% means about 35% of the blood in that chamber is pumped out per beat. It is one measure of pumping function, not a complete measure of heart health or individual risk.',
} as const

function MetricHelp({ term, explanation }: { term: string; explanation: string }) {
  const [open, setOpen] = useState(false)
  return <span className={`metric-help ${open ? 'is-open' : ''}`} onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false) }}>
    <button type="button" className="metric-help-trigger" aria-label={`What does ${term} mean?`} aria-describedby={`metric-help-${term.toLowerCase()}`} aria-expanded={open} onClick={() => setOpen(!open)}>?</button>
    <span id={`metric-help-${term.toLowerCase()}`} className="metric-help-popup" role="tooltip">{explanation}</span>
  </span>
}

function MusicResearch() {
  const { journey } = Route.useSearch()
  const [cases, setCases] = useState<MusicPilotCase[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [error, setError] = useState('')
  const selected = cases[selectedIndex]
  async function loadManifest(file: File | undefined) {
    if (!file) return
    try {
      const parsed = parseMusicPilotManifest(await file.text())
      setCases(parsed)
      setSelectedIndex(0)
      setError('')
    } catch (reason) {
      setCases([])
      setError(reason instanceof Error ? reason.message : 'Could not read the pilot manifest.')
    }
  }
  return <main className="research-page">
    <header className="research-header"><Link to="/" search={{ journey: journey ? 'ecg' : undefined }} className="brand">E<span>·</span>P <small>research</small></Link><nav aria-label="Primary navigation"><Link to="/journey" search={{ step: journey ? 'outcomes' : undefined }}>Guided journey</Link><Link to="/" search={{ journey: journey ? 'ecg' : undefined }}>ECG records</Link><Link to="/emidec" search={{ journey: journey ? 'mri' : undefined }}>MRI cases</Link><span className="nav-active">Observed outcomes</span><Link to="/lab" search={{ journey: journey ? 'next' : undefined }}>Simulation lab</Link></nav><ResearchThemeToggle /></header>
    {journey === 'outcomes' && <JourneyTrail stage="outcomes" />}
    <section className="research-hero"><div><p className="section-kicker">MUSIC · prospective heart-failure cohort</p><h1>Follow the patients.<br /><em>Respect the outcome.</em></h1><p>These people had ECG and clinical measurements at enrollment, followed by documented study outcomes. This view reports observed counts. It does not claim that our EP simulator predicts sudden death.</p><div className="hero-links"><a href="https://physionet.org/content/music-sudden-cardiac-death/1.0.1/">MUSIC dataset and license ↗</a><a href="https://physionet.org/content/music-sudden-cardiac-death/1.0.1/subject-info_codes.csv">Outcome codebook ↗</a></div></div><div className="hero-metrics"><div><strong>{summary.sourcePatients.toLocaleString()}</strong><span>patients with metadata</span></div><div><strong>{summary.sourceOutcomeCodes.suddenCardiacDeathCode3}</strong><span>recorded sudden deaths</span></div><div><strong>{summary.sourceOutcomeCodes.pumpFailureDeathCodes6Or7}</strong><span>pump-failure deaths</span></div></div></section>
    <section className="method-strip" aria-label="Evidence boundary"><div><b>Measured</b><span>Enrollment QRS and LVEF</span></div><div><b>Observed</b><span>Recorded follow-up outcomes</span></div><div><b>Incomplete</b><span>{summary.sourceStudyExitCodes.lostToFollowUpCode1} lost and {summary.sourceStudyExitCodes.transplantCode2} transplanted</span></div><div><b>Not linked</b><span>No CMR or EMIDEC patient match</span></div></section>
    <section className="explorer-section music-section"><div className="section-heading"><div><p className="section-kicker">Cohort audit · all 992 records</p><h2>What the source actually records</h2></div><p>Cause codes reconcile with {summary.sourceStudyExitCodes.deathCode3} recorded death exits. Cause code 0 includes people transplanted or lost to follow-up, so it is not a clean survivor group.</p></div>
      <div className="music-outcomes"><div><strong>{summary.sourceOutcomeCodes.suddenCardiacDeathCode3}</strong><span>Sudden cardiac deaths</span></div><div><strong>{summary.sourceOutcomeCodes.pumpFailureDeathCodes6Or7}</strong><span>Pump-failure deaths</span></div><div><strong>{summary.sourceOutcomeCodes.nonCardiacDeathCode1}</strong><span>Non-cardiac deaths</span></div><div><strong>{summary.sourceStudyExitCodes.transplantCode2 + summary.sourceStudyExitCodes.lostToFollowUpCode1}</strong><span>Transplant or lost follow-up</span></div></div>
      <div className="section-heading music-subheading"><div><p className="section-kicker">Exploratory descriptive breakdown</p><h2>Electrical width and pump function</h2></div><p>Groups use enrollment QRS and LVEF. Counts are unadjusted and do not account for different follow-up times or competing events. They are not risk estimates. Three records lack LVEF and are absent from this table.</p></div>
      <div className="music-glossary" aria-label="Understand the measurements"><div id="qrs-explained"><h3>QRS <MetricHelp term="QRS" explanation={metricExplanations.qrs} /></h3><p>The time an electrical signal takes to spread through the heart’s lower chambers. Measured in milliseconds (ms).</p></div><div id="lvef-explained"><h3>LVEF <MetricHelp term="LVEF" explanation={metricExplanations.lvef} /></h3><p>The share of blood pumped out of the heart’s main pumping chamber with each beat. Measured as a percentage.</p></div></div>
      <div className="music-table-wrap"><table className="music-table"><thead><tr><th scope="col"><a href="#qrs-explained">QRS</a></th><th scope="col"><a href="#lvef-explained">LVEF</a></th><th scope="col">Patients</th><th scope="col">Sudden death</th><th scope="col">Pump failure</th><th scope="col">Other death</th></tr></thead><tbody>{groups.map((group) => { const row = summary.exploratoryBaselineStrata.joint[group.key]; return <tr key={group.key}><th scope="row">{group.qrs}</th><td>{group.lvef}</td><td>{row.participants}</td><td>{row.suddenCardiacDeathCode3}</td><td>{row.pumpFailureDeathCodes6Or7}</td><td>{row.nonCardiacDeathCode1}</td></tr> })}</tbody></table></div>
      <p className="music-caution">The 120 ms and 35% cutoffs were chosen for an exploratory display after inspecting this dataset. Follow-up and censoring definitions require independent review before a prognostic analysis. The source metadata contain one masked age and three missing LVEF values. No model was fitted.</p>
    </section>
    <section id="same-patient-cases" className="mri-section music-pilot"><div className="section-heading"><div><p className="section-kicker">Same-person MUSIC case study · local only</p><h2>One person, measurements and follow-up</h2></div><p>Each case joins fields from one MUSIC subject record: baseline ECG timing, pumping function and recorded follow-up. The ten cases were selected without looking at outcomes.</p></div><div className="same-patient-scope"><strong>What is linked here</strong><span>ECG measurement + clinical measurement + follow-up in MUSIC</span><strong>What is separate</strong><span>PTB-XL ECG examples and EMIDEC MRI models belong to other people</span></div><p className="music-case-instructions">To inspect local examples, run <code>npm run research:pilot</code> and choose <code>artifacts/generated/ten-patient-pilot-manifest.json</code>. The ignored file stays in your browser.</p><label className="file-drop">Choose local case-study file<input type="file" accept=".json,application/json" onChange={(event) => void loadManifest(event.target.files?.[0])} /></label>{error && <p className="load-state" role="alert">{error}</p>}
      {selected && <div className="mri-grid"><div className="record-list"><div className="list-head"><strong>Ten MUSIC cases</strong><span>outcome-blind selection</span></div>{cases.map((record, index) => <button key={record.patientId} type="button" className={`record-row ${selectedIndex === index ? 'selected' : ''}`} onClick={() => setSelectedIndex(index)}><span><strong>Case {index + 1}</strong><small>QRS {record.qrsMs} ms · LVEF {record.lvefPct}%</small></span><span className="row-right"><small>View case</small></span></button>)}</div><div className="record-detail"><p className="section-kicker">One MUSIC subject · source-record fields</p><h3>Case {selectedIndex + 1}</h3><ol className="music-case-timeline"><li><small>At enrollment · measured</small><strong>Electrical timing: QRS {selected.qrsMs} ms</strong><span>Age {selected.age} years; QRS is an ECG measurement.</span></li><li><small>At enrollment · measured</small><strong>Pumping function: LVEF {selected.lvefPct}%</strong><span>Clinical measurement for this same MUSIC subject.</span></li><li><small>Later · recorded follow-up</small><strong>{musicOutcomeLabel(selected)}</strong><span>Reported follow-up: {selected.followUpDays.toLocaleString()} days. The event-time and censoring fields still need an independent audit.</span></li></ol><p className="detail-footnote">This is an observed record sequence, not a prediction or proof that QRS caused the outcome. The ten cases cannot estimate risk. We have no MRI or downloaded ECG waveform for this person; the PTB-XL and EMIDEC examples are separate patients.</p></div></div>}
    </section>
    <section className="research-next"><div><p className="section-kicker">Research boundary</p><h2>What makes the next study valid?</h2><p>Resolve event times and censoring, freeze a primary question and comparator, analyze the full eligible cohort, and validate in independent patients. A clinical prediction claim needs calibration and decision consequences, not just a compelling case story.</p></div><div><a href="https://physionet.org/content/music-sudden-cardiac-death/1.0.1/">Inspect source data →</a><Link to="/" search={{ journey: journey ? 'ecg' : undefined }}>Compare ECG research →</Link></div></section>
    <footer className="research-footer">MUSIC 1.0.1 · ODbL 1.0 · aggregate research view · no individual clinical decision support.</footer>
  </main>
}
