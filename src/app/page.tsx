import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AbilityCard } from "@/components/ability-card/AbilityCard";
import { ContactSection } from "@/components/contact/ContactSection";
import { Hero } from "@/components/hero/Hero";
import { LaboratoryExplorer } from "@/components/laboratories/LaboratoryExplorer";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ResearchList } from "@/components/research/ResearchList";
import { Terminal } from "@/components/terminal/Terminal";
import { Timeline } from "@/components/timeline/Timeline";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { featuredProjects } from "@/data/projects";
import { research } from "@/data/research";
import { timeline } from "@/data/timeline";
import { site } from "@/lib/site";

const pillars = [
  {
    index: "01",
    title: "Software",
    body: "Systems designed to be read, maintained and trusted — not just shipped.",
  },
  {
    index: "02",
    title: "Intelligence",
    body: "Models evaluated for what they actually do, including where they fail.",
  },
  {
    index: "03",
    title: "Experimentation",
    body: "Prototypes that answer a question before they try to impress anyone.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <Section
        id="about"
        index="01"
        label="Introduction"
        title={
          <>
            An engineer&apos;s laboratory,
            <br className="hidden sm:block" /> not a résumé.
          </>
        }
        lede={<p>{site.description}</p>}
      >
        <div className="mt-12 grid gap-px border-t border-line bg-line sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.index} className="bg-bg py-8 sm:px-6 sm:first:pl-0">
              <p className="mono-label">{pillar.index}</p>
              <h3 className="mt-4 text-[clamp(1.4rem,2.4vw,1.75rem)] text-ink">
                {pillar.title}
              </h3>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-ink2">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="laboratories"
        index="02"
        label="Laboratories"
        title={
          <>
            Four rooms,
            <br className="hidden sm:block" /> one practice.
          </>
        }
        lede={
          <p>
            The work moves between software, intelligence, research and hardware.
            Each laboratory is a way in — the projects are where they meet.
          </p>
        }
      >
        <LaboratoryExplorer />
      </Section>

      <Section
        id="work"
        index="03"
        label="Selected work"
        title="Built, measured, documented."
        lede={
          <p>
            Four projects across AI, embedded systems, security research and
            machine learning. Case studies are written as the evidence is
            verified.
          </p>
        }
      >
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {featuredProjects.map((project, index) => (
            <Reveal
              key={project.slug}
              className={
                index % 2 === 0
                  ? "lg:col-span-7"
                  : "lg:col-span-5"
              }
            >
              <ProjectCard
                project={project}
                size={index === 0 ? "feature" : "default"}
                className="h-full"
              />
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
          <p className="mono-label">Selected from four documented projects</p>
          <Link
            href="/work"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
          >
            All projects
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </Section>

      <Section
        id="research"
        index="04"
        label="Research observatory"
        title="Questions worth measuring."
        lede={
          <p>
            Benchmarks and experiments, recorded with their method and their
            limitations. Nothing is published here that has not been verified.
          </p>
        }
      >
        <ResearchList entries={research} />

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="mono-label">No publications claimed</p>
          <Link
            href="/research"
            className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink2 transition-colors hover:text-ink"
          >
            Enter the observatory
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </Section>

      <Section
        id="trajectory"
        index="05"
        label="Trajectory"
        title="A record, not a highlight reel."
        lede={
          <p>
            Education, projects and milestones appear in the order they happened.
            Entries are added only once they can be verified.
          </p>
        }
      >
        <Timeline entries={timeline} />
      </Section>

      <Section
        id="identity"
        index="06"
        label="Identity"
        title="The card in the wallet."
        lede={
          <p>
            A compact read on the same identity: disciplines, approach and the
            channels that actually exist today.
          </p>
        }
      >
        <AbilityCard />
      </Section>

      <Section
        id="terminal"
        index="07"
        label="Terminal"
        title="Read the machine."
        lede={
          <p>
            An optional way in for people who prefer asking to scrolling. It reads
            the same content as the rest of the site and executes nothing.
          </p>
        }
      >
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Terminal />
          </div>

          <div className="lg:col-span-3 lg:col-start-10">
            <p className="mono-label">Commands</p>
            <ul className="mt-4 space-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink3">
              {["help", "about", "projects", "skills", "research", "contact", "clear"].map(
                (command) => (
                  <li key={command}>{command}</li>
                ),
              )}
            </ul>
            <p className="mt-6 max-w-[32ch] text-sm leading-relaxed text-ink3">
              Command history works with the arrow keys. Nothing is executed on a
              server; the terminal only retrieves documented content.
            </p>
          </div>
        </div>
      </Section>

      <ContactSection />
    </>
  );
}
