"use client";

import { useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/lib/site";
import { Section } from "@/components/ui/Section";

/** 
 * Phase 5 contact block with form validation and mailto: fallback. 
 * Until a delivery provider is configured, the form submits to a mailto: 
 * link and shows the existing channels. 
 */
export function ContactSection() {
  return (
    <Section
      id="contact"
      index="08"
      label="Contact"
      title={
        <>,
          Have a problem worth <em className="italic">engineering?</em>
        </>
      }
      lede={
        <p>
          I&apos;m interested in software, intelligent systems and research that
          has to survive contact with reality. If that overlaps with what you are
          building, the door is open.
        </p>
      }
    >
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="border border-line">
            <div className="grid gap-2 py-2">
              <span className="flex items-center gap-3 text-ink3">
                <Mail aria-hidden="true" className="size-4" />
                <span className="mono-label">Email</span>
              </span>
              <span className="flex items-center gap-2 text-sm text-ink2">
                {site.links.email ? site.links.email : "Not published yet"}
              </span>
            </div>
            {site.links.email
              ? null
              : (
                <span className="text-ink3/80 text-[10px] uppercase tracking-[0.1em]">
                  Add a verified address to enable direct mail.
                </span>
              )}
          </div>

          <FormSection
            email={site.links.email}
            onSubmit={handleContactSubmit}
          />
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="flex h-full flex-col justify-between gap-8 border border-line bg-raised/40 p-6">
            <div>
              <p className="mono-label">Availability</p>
              <p className="mt-3 text-sm leading-relaxed text-ink2">
                Open to conversations about engineering work, research
                collaborations and experiments worth running.
              </p>
            </div>

            <div className="border-t border-line pt-5">
              <p className="mono-label">Response</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink3">
                Within a few days, when reachable
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

interface FormSectionProps {
  email?: string | null;
  onSubmit: (data: FormSubmitData) => Promise<void>;
}

interface FormSubmitData {
  name: string;
  email: string;
  message: string;
}

async function handleContactSubmit(data: FormSubmitData) {
  // TODO: replace with real delivery (Resend, Supabase, etc.)
  const mailto = `mailto:?subject=Portfolio%20inquiry&body=Name: ${data.name}&Email: ${data.email}&Message: ${data.message}`;
  window.location.href = mailto;
}

function FormSection({ email, onSubmit }: FormSectionProps) {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormSubmitData>({ name: "", email: "", message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(formData);
      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (e: unknown) {
      setError((e as { message: string })?.message || "Submission failed");
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  if (email) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Your name"
          value={formData.name}
          onChange={handleChange}
          required
          className="border border-line rounded px-3 py-2 w-full text-ink"
        />
        <input
          type="email"
          name="email"
          placeholder="Your email"
          value={formData.email}
          onChange={handleChange}
          required
          className="border border-line rounded px-3 py-2 w-full text-ink"
        />
        <textarea
          name="message"
          placeholder="Tell me about your project"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          required
          className="border border-line rounded px-3 py-2 w-full text-ink resize-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="border border-line rounded px-4 py-2 text-ink hover:border-ink hover:bg-surface transition-colors"
        >
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
    );
  }

  return (
    <div className="mt-6 p-4 bg-surface/50 rounded border border-line">
      <p className="mono-label">Contact form pending configuration</p>
      {status === "error" && (
        <p className="mt-2 text-sm text-ink1">
          Error: {error}
        </p>
      )}
      {status === "success" && (
        <p className="mt-2 text-sm text-ink2">
          Message sent successfully
        </p>
      )}
      <p className="mt-2 text-sm text-ink3">
        A delivery channel (e.g. Resend, Supabase) must be configured for the
        form to send messages. Until then, use one of the channels below.
      </p>
      <p className="mt-3 text-ink2/70">
        <a
          href={`mailto:${site.links.github}?subject=Portfolio%20inquiry`}
          className="inline-flex items-center gap-1 underline underline-offset-4 hover:decoration-ink"
        >
          <ArrowUpRight aria-hidden="true" className="size-3" /> GitHub: send an inquiry
        </a>
      </p>
      {email && (
        <p className="mt-3 text-ink2/70">
          <a
            href={`mailto:${email}?subject=Portfolio%20inquiry`}
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:decoration-ink"
          >
            <ArrowUpRight aria-hidden="true" className="size-3" /> Direct email
          </a>
        </p>
      )}
    </div>
  );
}