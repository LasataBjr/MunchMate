import Container from '../../../components/layout/Container'
import ContactInformation from './components/ContactInformation'
import ContactMessageForm from './components/ContactMessageForm'
import ContactFaq from './components/ContactFaq'
import { usePageTitle } from '../../../utils/usePageTitle';
import { Mail } from 'lucide-react'
import PageHeader from '../../../components/layout/PageHeader'

function ContactPage() {
  usePageTitle("Contact us");
  return (
    <>
      <PageHeader
        icon={Mail}
        title={<>Contact <span className="text-accent">us</span></>}
        description="Have a question about our vending machines or services? We are making it easier to get in touch."
      />

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <ContactInformation />
          </div>
          <div className="lg:col-span-3">
            <ContactMessageForm />
          </div>
        </div>

        <div className="mt-16">
          <ContactFaq />
        </div>
      </Container>
    </>
  )
}

export default ContactPage;