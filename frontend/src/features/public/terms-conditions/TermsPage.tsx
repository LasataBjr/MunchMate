
import { Link } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'

import Container from '../../../components/layout/Container'
import PageHeader from '../../../components/layout/PageHeader'


const sections = [
  {
    title: '1. Introduction',
    content: [
      'Welcome to GRAB 24 VENDINGS. These Terms & Conditions apply to your use of our website, machine catalogue, quotation requests, and purchasing services.',
      'By using this website or submitting an enquiry or order, you agree to these terms. If you do not agree, please do not use our services.',
    ],
  },
  {
    title: '2. Products and Machine Information',
    content: [
      'We make reasonable efforts to display accurate machine descriptions, images, specifications, and prices.',
      'Product images and descriptions are provided for general information. Actual specifications, features, availability, and included accessories should be confirmed in the quotation or other written order documentation.',
      'Machine availability may change without prior notice.',
    ],
  },
  {
    title: '3. Enquiries and Quotations',
    content: [
      'Customers may submit enquiries for one or more vending machine models through our website.',
      'Submitting an enquiry does not create a confirmed order or guarantee machine availability.',
      'A quotation will outline the relevant machine models, quantities, pricing, and other applicable terms. Any validity period or special conditions will be stated in the quotation.',
      'A quotation becomes eligible for order processing after the customer accepts it through the applicable process.',
      'If a quotation needs to be revised, the revised quotation will replace the previous offer only when accepted by the customer.',
    ],
  },
  {
    title: '4. Orders and Payment',
    content: [
      'Orders are created based on accepted quotations and the agreed quantities and prices.',
      'Full payment is required before physical machine inventory can be reserved for an order, unless a different written arrangement has been agreed.',
      'Online payments may be processed through supported payment providers, including Fonepay where available. Payment is considered complete only after successful confirmation from the payment provider.',
      'Customers should keep their payment references and confirmation details for future enquiries.',
      'Creating an order or initiating a payment does not, by itself, mean that payment has been completed.',
    ],
  },
  {
    title: '5. Stock Availability',
    content: [
      'Physical machine stock is subject to availability at the time of order fulfilment.',
      'If the required stock is unavailable after payment, the order may remain awaiting stock until the required machines become available and can be reserved.',
      'We will coordinate with the customer regarding stock availability and the next steps for fulfilment.',
      'Customers should contact us if they have questions about the availability or expected fulfilment of an order.',
    ],
  },
  {
    title: '6. Delivery and Installation',
    content: [
      'Delivery arrangements are coordinated after the relevant order and inventory requirements have been satisfied.',
      'Delivery schedules, charges, locations, and other arrangements will be communicated or confirmed separately.',
      'Installation may be scheduled separately from delivery, depending on the order and agreed arrangements.',
      'Customers are responsible for providing accurate delivery details and ensuring that the delivery location is reasonably prepared to receive the machine.',
      'Any additional delivery or installation requirements should be agreed upon in writing.',
    ],
  },
  {
    title: '7. Cancellation, Refunds and Changes',
    content: [
      'Requests to change or cancel an enquiry, quotation, or order should be submitted to our team as soon as possible.',
      'Cancellation and refund eligibility will depend on the order status, payment status, fulfilment progress, the agreed quotation terms, and applicable law.',
      'A payment request that is still pending should not be treated as a completed payment. Customers should check the payment status before attempting another payment.',
      'Please contact us to discuss a cancellation, refund, or order change. Any agreed resolution will be communicated to the customer.',
    ],
  },
  {
    title: '8. Warranty and After-Sales Support',
    content: [
      'Warranty coverage, duration, exclusions, and conditions depend on the particular machine and the terms provided with the quotation or product documentation.',
      'Customers should review the applicable warranty details before confirming an order.',
      'For questions about a purchased machine or an existing order, please contact our team through the Contact Us page.',
    ],
  },
  {
    title: '9. Customer Responsibilities',
    content: [
      'Customers must provide accurate contact, account, quotation, payment, and delivery information.',
      'Customers are responsible for keeping their account login credentials confidential and for activities carried out through their accounts.',
      'Customers must not misuse the website, interfere with its operation, submit misleading information, or attempt unauthorized access to other accounts or systems.',
    ],
  },
  {
    title: '10. Website Use and Availability',
    content: [
      'We aim to keep the website available and accurate, but we cannot guarantee uninterrupted access or that the website will always be free from errors.',
      'We may update, modify, or temporarily restrict parts of the website for maintenance, security, or operational reasons.',
      'Website content must not be copied, misused, or reproduced for commercial purposes without appropriate permission.',
    ],
  },
  {
    title: '11. Limitation of Liability',
    content: [
      'To the extent permitted by applicable law, GRAB 24 VENDINGS is not responsible for losses caused by inaccurate information supplied by customers, misuse of the website, or interruptions beyond our reasonable control.',
      'Nothing in these terms excludes or limits any rights or responsibilities that cannot legally be excluded or limited under applicable law.',
    ],
  },
  {
    title: '12. Changes to These Terms',
    content: [
      'We may update these Terms & Conditions when our services, business processes, or legal requirements change.',
      'The updated version will be published on this page with a revised update date. Continued use of the website after an update means you are using the website under the updated terms, subject to applicable law.',
    ],
  },
  {
    title: '13. Contact Us',
    content: [
      'If you have questions about these Terms & Conditions, quotations, payments, delivery, or orders, please contact our team through our Contact Us page.',
    ],
  },
]

function TermsPage() {
  return (
    <div className="min-h-screen bg-bg">
      <PageHeader
        icon={FileText}
        title={
          <>
            Terms & <span className="text-accent">Conditions</span>
          </>
        }
        description="Please review the terms that apply when browsing our website, requesting quotations, purchasing vending machines, and using our services."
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
              Need clarification?{' '}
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

export default TermsPage;
