import { createFileRoute, Link } from '@tanstack/react-router'
import { EpLabWorkspace } from '@aartisr/ep-react'
import '@aartisr/ep-react/styles.css'
import { ResearchThemeToggle } from '../components/ResearchThemeToggle'
import { JourneyTrail } from '../components/JourneyTrail'
import { detailSearch } from '../research/journeyFlow'

export const Route = createFileRoute('/lab')({ validateSearch: (search) => detailSearch(search, 'next'), component: LabPage })

function LabPage() {
  const { journey } = Route.useSearch()
  return (
    <main className="lab-page">
      <header className="lab-header">
        <Link to="/" search={{ journey: journey ? 'ecg' : undefined }} className="back-link">← Electro Physiology</Link>
        <Link to="/journey" search={{ step: journey ? 'next' : undefined }} className="back-link">Guided journey</Link>
        <Link to="/music" search={{ journey: journey ? 'outcomes' : undefined }} className="back-link">Observed outcomes</Link>
        <span>Interactive tissue model</span>
        <ResearchThemeToggle />
      </header>
      {journey === 'next' && <JourneyTrail stage="next" />}
      <section className="lab-intro" aria-labelledby="lab-title">
        <div><p className="section-kicker">Explore a mechanism · interactive model</p><h1 id="lab-title">See how an electrical wave<br /><em>moves through tissue.</em></h1><p>Change an illustrative tissue pattern and send an early beat. Watch where the model slows, stops, or circulates. This helps form research questions about conduction; it does not reproduce a patient’s heart.</p><div className="lab-intro-links"><a href="#lab-workspace">Start the experiment ↓</a><Link to="/music" hash="same-patient-cases">See observed patient cases ↗</Link></div></div>
        <aside><small>Read the evidence correctly</small><strong>Modeled wave ≠ measured outcome</strong><p>The 3D heart is a display of calculations on a simplified tissue grid. Real MUSIC patients have recorded measurements and follow-up in a separate view.</p></aside>
      </section>
      <div id="lab-workspace" className="lab-workspace-anchor">
      <EpLabWorkspace />
      </div>
    </main>
  )
}
