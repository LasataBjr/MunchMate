
import { Mail } from "lucide-react";

import Container from "../../../components/layout/Container";
import PageHeader from "../../../components/layout/PageHeader";
import { usePageTitle } from "../../../utils/usePageTitle";

import ContactInformation from "./components/ContactInformation";
import ContactMessageForm from "./components/ContactMessageForm";
import ContactFaq from "./components/ContactFaq";

function ContactPage() {
  usePageTitle("Contact us");

  return (
    <>
      <PageHeader
        icon={Mail}
        title={
          <>
            Contact <span className="text-accent">us</span>
          </>
        }
        description="Have a question about our vending machines or services? Send us a message and our team will get back to you."
      />

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-5">
          <section className="lg:col-span-2">
            <ContactInformation />
          </section>

          <section className="lg:col-span-3">
            <ContactMessageForm />
          </section>
        </div>

        <section className="mt-16">
          <ContactFaq />
        </section>
      </Container>
    </>
  );
}

export default ContactPage;
