import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Timeline } from "@/components/timeline/Timeline";
import { Section } from "@/components/ui/Section";
import { capabilityGroups, interests } from "@/data/capabilities";
import { timeline } from "@/data/timeline";
import { bio, education } from "@/data/about";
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
            {site.name} is a third-year computer science student who builds AI
            systems end to end, and learns by shipping them.
          </p>
        }
      />

      <Section
        id="profile"
        index="01"
        label="Profile"
        title="Learning by building."
        lede={
          <p>
            Curiosity is cheap. The work here is about turning it into systems that
            can be inspected, measured and improved.
          </p>
        }
      >
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="prose-body space-y-4 lg:col-span-7">
            {bio.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-line p-5">
              <p className="mono-label">Education</p>
              <p className="mt-3 text-sm text-ink">{education.institution}</p>
              <p className="mt-1 text-sm text-ink2">{education.degree}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3">
                {education.years}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-ink3">
                {education.coursework.join(" · ")}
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
            Every tool below is used in at least one public project, so each one
            can be checked against real code.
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
