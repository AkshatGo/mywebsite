import { ArrowUpRight, GitBranch, Mail, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { Section } from "@/components/ui/Section";

/**
 * Phase 1 contact block. The delivery-backed form lands in Phase 5;
 * until then the channels shown are the only real ones.
 */
export function ContactSection() {
  return (
    <Section
      id="contact"
      index="07"
      label="Contact"
      title={
        <>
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
            <ChannelRow
              icon={<Mail aria-hidden="true" className="size-4" />}
              label="Email"
              value="Not published yet"
              note="Add a verified address to enable direct mail."
            />
            <ChannelRow
              icon={<GitBranch aria-hidden="true" className="size-4" />}
              label="GitHub"
              value="github.com/AkshatGo"
              href={site.links.github}
            />
            <ChannelRow
              icon={<MapPin aria-hidden="true" className="size-4" />}
              label="Location"
              value="Not published"
              note="Timezone shown once confirmed."
            />
          </div>

          <p className="mono-label mt-4">
            Message form — enabled when a delivery channel is configured
          </p>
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

interface ChannelRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
  href?: string;
}

function ChannelRow({ icon, label, value, note, href }: ChannelRowProps) {
  const body = (
    <>
      <span className="flex items-center gap-3 text-ink3">
        {icon}
        <span className="mono-label">{label}</span>
      </span>

      <span className="flex items-center gap-2 text-sm text-ink2">
        {value}
        {href && (
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 text-ink3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        )}
      </span>

      {note && (
        <span className="col-span-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3/80 sm:col-span-1">
          {note}
        </span>
      )}
    </>
  );

  const className =
    "group grid gap-2 border-b border-line px-5 py-5 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={`${className} transition-colors hover:bg-surface/50`}
      >
        {body}
      </a>
    );
  }

  return <div className={className}>{body}</div>;
}
