
import { useState, type FormEvent } from "react";
import { Info, CheckCircle2, AlertCircle, Send } from "lucide-react";

import Button from "../../../../components/ui/Button";
import { api } from "../../../../lib/api";

const inputClass =
  "w-full rounded-md border border-line bg-card px-4 py-2.5 text-sm text-fg placeholder:text-fg-muted " +
  "focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20 " +
  "disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-fg-muted";

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

function ContactMessageForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setSuccessMessage("");
    setErrorMessage("");

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (name.length < 2) {
      setErrorMessage("Please enter a name with at least 2 characters.");
      return;
    }

    if (message.length < 10) {
      setErrorMessage("Your message must contain at least 10 characters.");
      return;
    }

    if (name.length > 100 || email.length > 254 || message.length > 5000) {
      setErrorMessage("Your message exceeds the allowed length.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/contact", {
        name,
        email,
        message,
      });

      setSuccessMessage(
        response.data.message ||
          "Your message has been received successfully. Thank you for contacting us!",
      );

      setFormData({
        name: "",
        email: "",
        message: "",
      });
    } catch (error: unknown) {
      console.error("Contact form submission failed:", error);

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const apiError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        setErrorMessage(
          apiError.response?.data?.message ||
            "Unable to send your message. Please try again.",
        );
      } else {
        setErrorMessage(
          "Unable to connect to the server. Please check your internet connection and try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="contact-form-heading"
      className="rounded-xl border border-line bg-card p-6 shadow-sm sm:p-8"
    >
      <h2 id="contact-form-heading" className="text-xl font-semibold text-fg">
        Send us a message
      </h2>

      <div className="mt-4 flex items-start gap-3 rounded-lg bg-surface-alt p-3 text-sm text-fg-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          Have a question about our vending machines or services? Fill out the
          form below and our team will receive your message.
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <fieldset disabled={loading} className="space-y-4">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-1 block text-sm font-medium text-fg"
            >
              Name
            </label>

            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1 block text-sm font-medium text-fg"
            >
              Email address
            </label>

            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1 block text-sm font-medium text-fg"
            >
              Message
            </label>

            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              minLength={10}
              maxLength={5000}
              value={formData.message}
              onChange={handleChange}
              placeholder="How can we help you?"
              className={`${inputClass} resize-y`}
            />

            <p className="mt-1 text-right text-xs text-fg-muted">
              {formData.message.length}/5000 characters
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              "Sending message..."
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send message
              </>
            )}
          </Button>
        </fieldset>
      </form>
    </section>
  );
}

export default ContactMessageForm;
