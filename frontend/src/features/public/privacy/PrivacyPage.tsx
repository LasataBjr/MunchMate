
import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

import Container from '../../../components/layout/Container'
import PageHeader from '../../../components/layout/PageHeader'

const sections = [
  {
    title: '1. Introduction',
    content: [
      'GRAB 24 VENDINGS respects your privacy and aims to handle your personal information responsibly.',
      'This Privacy Policy explains what information may be collected when you visit our website, create an account, submit an enquiry, request a quotation, or place an order.',
    ],
  },
  {
    title: '2. Information We Collect',
    content: [
      'Account information: Your name, email address, phone number, and account details when you register or update your profile.',
      'Enquiry and contact information: Your name, email address, message, and other information you choose to provide through our contact and enquiry forms.',
      'Order information: Quotation details, machine selections, quantities, order history, delivery information, and related records.',
      'Payment information: Payment references, transaction identifiers, payment amounts, and payment statuses needed to manage and verify transactions.',
      'Technical information: Information such as browser details, device information, and basic session data that may be processed when you use the website.',
    ],
  },
  {
    title: '3. How We Use Your Information',
    content: [
      'We use collected information to create and manage customer accounts.',
      'We use it to respond to enquiries, prepare quotations, process orders, verify payments, and coordinate delivery and installation.',
      'We may use your contact details to send important updates about your enquiries, quotations, payments, and orders.',
      'We also use relevant information to maintain website security, prevent misuse, troubleshoot technical problems, and meet applicable legal obligations.',
    ],
  },
  {
    title: '4. Payment Processing',
    content: [
      'Where online payments are available, payment transactions may be handled through third-party payment providers such as Fonepay.',
      'Payment providers may collect and process information under their own privacy policies and terms.',
      'Our system may retain payment references, transaction identifiers, amounts, and payment statuses to verify and manage customer orders.',
      'Customers should use the payment provider’s official payment interface and should not send passwords, PINs, or one-time verification codes through our contact forms.',
    ],
  },
  {
    title: '5. Cookies and Session Information',
    content: [
      'Our website may use essential browser storage, cookies, or similar technologies to support account authentication, maintain sessions, and protect access to customer and administrative areas.',
      'These technologies help the website remember that you are signed in and allow protected pages to work correctly.',
      'Disabling essential browser storage or cookies may prevent some website features from working properly.',
    ],
  },
  {
    title: '6. Sharing of Information',
    content: [
      'We do not intend to sell your personal information.',
      'Information may be shared with service providers when necessary to operate our website and services. These may include payment providers, hosting or infrastructure providers, and email or notification services.',
      'We may also disclose information where required by applicable law or where reasonably necessary to protect our business, customers, website, or legal rights.',
      'We aim to share only information reasonably needed for the relevant purpose.',
    ],
  },
  {
    title: '7. Data Storage and Security',
    content: [
      'We take reasonable technical and organizational steps to protect information from unauthorized access, loss, misuse, or alteration.',
      'No website, online service, or electronic storage method can be guaranteed to be completely secure.',
      'We retain information for as long as reasonably necessary to manage accounts, enquiries, quotations, orders, payments, business records, and legal obligations.',
    ],
  },
  {
    title: '8. Your Choices and Rights',
    content: [
      'You may review and update available account information through your customer profile.',
      'You may contact us to request access to, correction of, or information about personal data associated with your account or enquiries, subject to applicable law and reasonable verification.',
      'Some records may need to be retained for legitimate business, transaction, security, or legal purposes.',
    ],
  },
  {
    title: '9. Third-Party Services and Links',
    content: [
      'Our website may connect to or use third-party services, including payment providers and external websites.',
      'Those services operate under their own terms and privacy policies. We are not responsible for the privacy practices or content of third-party websites.',
      'We encourage customers to review the relevant third-party privacy information before using those services.',
    ],
  },
  {
    title: '10. Children’s Privacy',
    content: [
      'Our website and vending machine purchasing services are intended for business customers and general adult users, not specifically for children.',
      'Please contact us if you believe a child has provided personal information through our website.',
    ],
  },
  {
    title: '11. Changes to This Privacy Policy',
    content: [
      'We may update this Privacy Policy when our services, data practices, or legal requirements change.',
      'Any revised version will be published on this page with an updated date.',
    ],
  },
  {
    title: '12. Contact Us',
    content: [
      'If you have questions about this Privacy Policy or how your personal information is handled, please contact us through our Contact Us page.',
    ],
  },
]

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-bg">
      <PageHeader
        icon={ShieldCheck}
        title={
            <>
            Your privacy <span className="text-accent">matters to us</span>
            </>
        }
        description="Learn how GRAB 24 VENDINGS collects, uses, stores, and protects your personal information when you use our website and services."
       />

      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl rounded-xl border border-line bg-card p-5 shadow-sm sm:p-8 lg:p-10">
          <div className="space-y-9">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-semibold text-fg sm:text-xl">
                  {section.title}
                </h2>

                <div className="mt-3 space-y-3">
                  {section.content.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-7 text-fg-muted sm:text-base"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <p className="text-sm text-fg-muted">
              Have a privacy-related question?{' '}
              <Link
                to="/contact"
                className="font-semibold text-accent hover:underline"
              >
                Contact our team
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </div>
  )
}

export default PrivacyPage;
