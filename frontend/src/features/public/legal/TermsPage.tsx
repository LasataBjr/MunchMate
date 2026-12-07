import { FileText } from 'lucide-react'

import { usePageTitle } from '../../../utils/usePageTitle'

import LegalPage from './components/LegalPage'
import { termsSections, termsSummary } from './content/terms'

function TermsPage() {
  usePageTitle('Terms & Conditions')

  return (
    <LegalPage
      icon={FileText}
      printTitle="Terms & Conditions"
      title={
        <>
          Terms & <span className="text-accent">Conditions</span>
        </>
      }
      description="The terms that apply when you browse our website, request quotations and buy and install vending machines with us."
      summary={termsSummary}
      sections={termsSections}
      related={[
        {
          to: '/privacy',
          title: 'Privacy Policy',
          text: 'How we collect, use and protect your personal information.',
        },
      ]}
    />
  )
}

export default TermsPage;