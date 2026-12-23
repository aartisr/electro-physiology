import { createFileRoute } from '@tanstack/react-router'
import { PatientResearchExplorer } from '../components/PatientResearchExplorer'
import { detailSearch } from '../research/journeyFlow'

export const Route = createFileRoute('/')({
  validateSearch: (search) => detailSearch(search, 'ecg'),
  component: EcgRoute,
})

function EcgRoute() {
  const { journey } = Route.useSearch()
  return <PatientResearchExplorer journeyActive={journey === 'ecg'} />
}
