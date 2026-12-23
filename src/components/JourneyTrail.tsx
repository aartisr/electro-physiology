import { Link } from '@tanstack/react-router'
import { journeyStages, nextStage, stageIndex, type JourneyStage } from '../research/journeyFlow'

const titles: Record<JourneyStage, string> = {
  ecg: 'Measure the signal',
  mri: 'Test a mechanism',
  outcomes: 'Check outcomes',
  next: 'Design the study',
}

const prompts: Record<JourneyStage, string> = {
  ecg: 'This shows electrical timing. Next: could tissue changes affect how a signal travels?',
  mri: 'This tests a possible mechanism in a model. Next: what has actually happened to patients?',
  outcomes: 'MUSIC links ECG and follow-up in its own patients. Next: what would test the tissue hypothesis?',
  next: 'This is a model workspace. Return to the study design to see what evidence is still needed.',
}

/** Only render on an explicit journey detour; ordinary research browsing stays uncluttered. */
export function JourneyTrail({ stage }: { stage: JourneyStage }) {
  const next = nextStage(stage)
  return <aside className="journey-trail" aria-label="Guided journey progress">
    <div className="journey-trail-inner">
      <div className="journey-trail-context"><span>Guided journey · step {stageIndex(stage) + 1} of {journeyStages.length}</span><strong>{titles[stage]}</strong><small>{prompts[stage]}</small></div>
      <ol className="journey-trail-steps" aria-label="Journey steps">{journeyStages.map((item, index) => <li key={item} className={item === stage ? 'current' : index < stageIndex(stage) ? 'visited' : ''} aria-current={item === stage ? 'step' : undefined}><span>{index + 1}</span><b>{titles[item]}</b></li>)}</ol>
      <div className="journey-trail-actions"><Link className="journey-trail-back" to="/journey" search={{ step: stage }} hash="journey-story">Back to this step</Link><Link className="journey-trail-next" to="/journey" search={{ step: next ?? stage }} hash={next ? 'journey-story' : 'journey-conclusion'}>{next ? `Continue: ${titles[next]}` : 'See the conclusion'} <span aria-hidden="true">→</span></Link></div>
    </div>
  </aside>
}
