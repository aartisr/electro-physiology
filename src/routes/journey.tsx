import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import ptb from '../../public/research/ptbxl-summary.json'
import music from '../../docs/artifacts/music-metadata-feasibility.json'
import emidec from '../../docs/artifacts/ep-emidec-benchmark-v3-summary.json'
import { ResearchThemeToggle } from '../components/ResearchThemeToggle'
import { stageIndex, storySearch, type JourneyStage } from '../research/journeyFlow'

export const Route = createFileRoute('/journey')({ validateSearch: storySearch, component: ResearchJourney })

const chapters = [
  {
    id: 'ecg', number: '01', label: 'Measure the signal', source: 'PTB-XL + PTB-XL+', kind: 'Measured ECG',
    title: 'What does the electrical signal show?',
    body: 'Electrophysiology studies how electrical signals move through the heart. An ECG records their timing and rhythm at the body surface.',
    relevance: 'This gives us something measurable: electrical timing. The research question is whether differences in that timing help explain later events.',
    finding: `${ptb.records.toLocaleString()} ECG recordings from ${ptb.patients.toLocaleString()} people`,
    boundary: 'PTB-XL does not provide the later outcomes needed to test that question in these people.',
    action: 'Inspect a real ECG', to: '/' as const,
  },
  {
    id: 'mri', number: '02', label: 'Test a mechanism', source: 'EMIDEC', kind: 'MRI measured · activation modeled',
    title: 'Could damaged tissue change that signal?',
    body: 'Heart muscle and injured regions are mapped from real MRI scans. A model then tests how an electrical wave might move through those maps.',
    relevance: 'This is a testable electrophysiology mechanism: tissue differences may change electrical travel. The model generates a hypothesis, not a clinical finding.',
    finding: `${emidec.datasetCounts.processed} MRI cases analyzed · ${emidec.datasetCounts.pathologicalWithNoReflow} with no-reflow masks`,
    boundary: 'The electrical response is simulated. EMIDEC does not link these MRI cases to measured ECG timing or later rhythm outcomes.',
    action: 'Inspect an MRI model', to: '/emidec' as const,
  },
  {
    id: 'outcomes', number: '03', label: 'Check outcomes', source: 'MUSIC', kind: 'ECG + follow-up observed',
    title: 'Do electrical measures relate to later events?',
    body: 'MUSIC followed people with heart failure. It includes ECG measurements and recorded outcomes for those same people.',
    relevance: 'This is a patient-centered test we can start after data audit: study whether prespecified ECG measures are associated with observed outcomes in MUSIC.',
    finding: `${music.sourcePatients.toLocaleString()} people · ${music.sourceOutcomeCodes.suddenCardiacDeathCode3} recorded sudden cardiac deaths`,
    boundary: 'An association is not a personal prediction or proof of an electrical cause. Outcome timing and censoring must be audited before time-to-event analysis. MUSIC has no linked MRI here.',
    action: 'Inspect MUSIC outcomes', to: '/music' as const,
  },
  {
    id: 'next', number: '04', label: 'Design the study', source: 'Research plan', kind: 'To be tested',
    title: 'What would test the whole idea?',
    body: 'In one consented cohort, collect ECG, MRI, clinical context, treatments and dated outcomes for each person. Prespecify the analysis and repeat it in an independent cohort.',
    relevance: 'The key test is whether a validated tissue-based electrical feature adds useful information beyond established clinical and ECG measures.',
    finding: 'One cohort with linked measurements · clear endpoints · external validation',
    boundary: 'PTB-XL, EMIDEC and MUSIC contain different people. Their records cannot be joined into a patient trajectory, and the current model is not a validated predictor.',
    action: 'Explore the model lab', to: '/lab' as const,
  },
] as const

function ResearchJourney() {
  const { step } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [active, setActive] = useState(() => stageIndex(step))
  const titleRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  useEffect(() => { setActive(stageIndex(step)) }, [step])
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    titleRef.current?.focus()
  }, [active])
  useEffect(() => {
    if (step && window.location.hash === '#journey-story') titleRef.current?.focus()
  }, [])
  function showChapter(index: number) {
    setActive(index)
    void navigate({ search: { step: chapters[index].id }, replace: true, resetScroll: false })
  }
  const chapter = chapters[active]
  return <main className="research-page journey-page">
    <header className="research-header"><Link to="/" className="brand">E<span>·</span>P <small>research</small></Link><nav aria-label="Primary navigation"><span className="nav-active">Guided journey</span><Link to="/">Explore the research</Link></nav><ResearchThemeToggle /></header>

    <section className="journey-hero" aria-labelledby="journey-title">
      <div className="journey-hero-copy"><p className="section-kicker">The electrophysiology question · four short steps</p><h1 id="journey-title">Can heart signals<br /><em>help explain</em><br />later events?</h1><p>We measure electrical timing, test how injured tissue might affect it, and study whether ECG measures relate to later events such as sudden cardiac death. Follow what the evidence supports today.</p><a className="journey-start" href="#journey-story">Follow the research question <span aria-hidden="true">↓</span></a></div>
      <div className="journey-evidence-map" aria-label="Research map: ECG signal in PTB-XL, tissue model in EMIDEC, and ECG with outcomes in MUSIC are distinct cohorts"><p>One question · three kinds of evidence</p><div><span><small>Measure</small><strong>Electrical signal</strong><em>PTB-XL</em></span><span><small>Test a mechanism</small><strong>Injured tissue</strong><em>EMIDEC model</em></span><span><small>Check in people</small><strong>ECG + outcomes</strong><em>MUSIC</em></span></div><footer>Different patients today <span aria-hidden="true">·</span> A linked study is the next test</footer></div>
    </section>

    <section id="journey-story" className="journey-story" aria-labelledby="story-title"><div className="journey-story-heading"><p className="section-kicker">Follow the research question</p><h2 id="story-title">From signal to a study we can test.</h2><p>Each source answers one part. The cohorts are separate. Choose a step, or press Continue.</p></div>
      <div className="journey-workspace"><nav className="journey-steps" aria-label="Journey chapters">{chapters.map((item, index) => <button key={item.number} type="button" className={active === index ? 'active' : ''} aria-pressed={active === index} onClick={() => showChapter(index)}><span className="journey-step-number">{item.number}</span><span><b>{item.label}</b><small>{item.source}</small></span><span aria-hidden="true">→</span></button>)}</nav>
        <article className={`journey-chapter journey-chapter-${active}`} key={chapter.number}><div className="journey-chapter-top"><span>{chapter.source} · {chapter.kind}</span><span>Step {active + 1} of {chapters.length}</span></div><h3 ref={titleRef} tabIndex={-1}>{chapter.title}</h3><p>{chapter.body}</p><div className="journey-relevance"><small>Why this matters for electrophysiology</small><p>{chapter.relevance}</p></div><div className="journey-finding"><small>Evidence in this source</small><strong>{chapter.finding}</strong></div><div className="journey-boundary"><small>What this cannot establish</small><p>{chapter.boundary}</p></div><div className="journey-chapter-actions"><button type="button" onClick={() => showChapter((active + 1) % chapters.length)}>{active === chapters.length - 1 ? 'Start again' : 'Continue'} <span aria-hidden="true">→</span></button><Link to={chapter.to} search={{ journey: chapter.id as JourneyStage }} hash={chapter.id === 'outcomes' ? 'same-patient-cases' : undefined}>{chapter.id === 'outcomes' ? 'Open same-person cases' : chapter.action} <span aria-hidden="true">↗</span></Link></div></article>
      </div>
    </section>

    <section id="journey-conclusion" className="journey-conclusion"><p className="section-kicker">The research case</p><h2>Start with observed outcomes. Then test the <em>mechanism.</em></h2><div className="journey-research-path"><div><small>Possible now</small><strong>ECG + outcomes in MUSIC</strong><p>Audit the endpoint and follow-up fields, then test a prespecified association in the same patients.</p></div><div><small>Needs a new linked cohort</small><strong>ECG + MRI + outcomes</strong><p>Validate the electrical model, measure all inputs in the same people, and test whether it adds value in independent patients.</p></div></div><div><Link to="/music" hash="same-patient-cases">Open same-person cases <span aria-hidden="true">↗</span></Link><a href="https://physionet.org/content/music-sudden-cardiac-death/1.0.1/">Inspect the MUSIC source <span aria-hidden="true">↗</span></a></div></section>
    <footer className="research-footer">Sources: PTB-XL / PTB-XL+ · MUSIC 1.0.1 · EMIDEC. Aggregates describe different patients. Research use only; no individual clinical decision support.</footer>
  </main>
}
