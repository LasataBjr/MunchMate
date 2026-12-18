import { ChevronDown } from 'lucide-react'
import { contactFaqs } from '../../../../config/seo'

function ContactFaq() {
  return (
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-2xl text-accent font-bold tracking-tight">
        Frequently Asked Questions
      </h2>

      <div className="mt-6 divide-y divide-line border border-line bg-card">
        {contactFaqs.map(({ question, answer }) => (
          <details key={question} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-fg [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                className="h-5 w-5 shrink-0 text-fg-muted transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-6 text-fg-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default ContactFaq;
