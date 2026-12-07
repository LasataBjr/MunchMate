import { ShieldCheck } from 'lucide-react'

import { usePageTitle } from '../../../utils/usePageTitle'

import LegalPage from './components/LegalPage'
import { privacySections, privacySummary } from './content/privacy'

function PrivacyPage() {
  usePageTitle('Privacy Policy')

  return (
    <LegalPage
      icon={ShieldCheck}
      printTitle="Privacy Policy"
      title={
        <>
          Your privacy <span className="text-accent">matters to us</span>
        </>
      }
      description="How we collect, use, store and protect your personal information when you use our website and services."
      summary={privacySummary}
      sections={privacySections}
      related={[
        {
          to: '/terms',
          title: 'Terms & Conditions',
          text: 'The terms for quotations, orders, payment, delivery and installation.',
        },
      ]}
    />
  )
}

export default PrivacyPage;