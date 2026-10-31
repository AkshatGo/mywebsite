import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Timeline } from "@/components/timeline/Timeline";
import { Section } from "@/components/ui/Section";
import { capabilityGroups, interests } from "@/data/capabilities";
import { timeline } from "@/data/timeline";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Akshat Godika — software engineer, AI/ML explorer, researcher and experimenter. Background, trajectory and capabilities.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        index="A"
        label="About"
        title="Engineer first, experimenter always."
        lede={
          <p>
            {site.name} works across software engineering, machine learning,
            research and embedded systems. The common thread is the same: take an
            unclear problem and make it into something that runs.
          </p>
        }
      />

      <Section
        id="profile"
        index="01"
        label="Profile"
        title="What this practice is for."
        lede={
          <p>
            Curiosity is cheap. The work here is about turning it into systems that
            can be inspected, measured and improved.
          </p>
        }
      >
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="prose-body space-y-4 lg:col-span-7">
            <p>
              The portfolio is organised as a laboratory rather than a résumé:
              four disciplines, one practice. Software engineering provides the
              structure, machine learning the questions, research the evidence and
              embedded systems the reminder that the physical world does not
              negotiate.
            </p>
            <p>
              Projects are documented as case studies — problem, motivation,
              architecture, method, results, limitations. Where a detail does not
              exist yet, the page says so instead of filling the gap.
            </p>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-dashed border-line p-5">
              <p className="mono-label">Long-form biography</p>
              <p className="mt-3 text-sm leading-relaxed text-ink3">
                Awaiting a verified personal narrative — education, background and
                the path into engineering.
              </p>
            </div>

            <a
              href={site.links.github}
              target="_blank"
              rel="noreferrer noopener"
              className="group mt-4 flex items-center justify-between border border-line px-5 py-4 transition-colors hover:border-linestrong"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink2">
                github.com/AkshatGo
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 text-ink3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </Section>

      <Section
        id="trajectory"
        index="02"
        label="Trajectory"
        title="The order things happened in."
        lede={
          <p>
            Education, research and projects, listed chronologically. Entries are
            added when they can be verified.
          </p>
        }
      >
        <Timeline entries={timeline} />
      </Section>

      <Section
        id="capabilities"
        index="03"
        label="Capabilities"
        title="What is actually claimed."
        lede={
          <p>
            Disciplines and approach come from the practice itself. Tooling stays
            unlisted until it is verified — an empty list is more honest than a
            padded one.
          </p>
        }
      >
        <div className="mt-12 grid gap-px border-t border-line bg-line sm:grid-cols-3">
          {capabilityGroups.map((group) => (
            <div key={group.label} className="bg-bg py-8 sm:px-6 sm:first:pl-0">
              <p className="mono-label">{group.label}</p>
              {group.items.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {group.items.map((item) => (
                    <li key={item} className="text-sm text-ink2">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3">
                  Awaiting verified stack
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <p className="mono-label">Interests</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {interests.map((interest) => (
              <span
                key={interest}
                className="border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="contact-cta"
        index="04"
        label="Next"
        title="The rest is a conversation."
        lede={
          <p>
            If the work overlaps with something you are building, the contact page
            has the channels that exist today.
          </p>
        }
      >
        <div className="mt-10">
          <Link href="/contact" className="btn btn-solid">
            Contact
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </Section>
    </>
  );
}
