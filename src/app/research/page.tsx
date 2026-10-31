import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { ResearchList } from "@/components/research/ResearchList";
import { Section } from "@/components/ui/Section";
import { research } from "@/data/research";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Benchmarks and experiments by Akshat Godika, recorded with method and limitations. No unverified publications.",
};

export default function ResearchPage() {
  return (
    <>
      <PageHeader
        index="R"
        label="Research observatory"
        title="Evidence before adjectives."
        lede={
          <p>
            A record of benchmarks, investigations and experiments. Each entry is
            expected to carry its method, its findings and its limitations — or to
            say plainly that they are not ready.
          </p>
        }
        meta="No publications claimed"
      />

      <Section
        id="records"
        index="01"
        label="Records"
        title="Active research"
        lede={
          <p>
            Two lines of work are currently open. Neither has published results
            yet; the entries are here so the gap is visible rather than hidden.
          </p>
        }
      >
        <ResearchList entries={research} />
      </Section>

      <Section
        id="publications"
        index="02"
        label="Publications"
        title="Nothing published, nothing implied."
        lede={
          <p>
            There are no papers, preprints or citations listed. When one exists it
            will appear here with venue, year and a verifiable identifier.
          </p>
        }
      >
        <div className="mt-12 border border-dashed border-line p-6 sm:p-8">
          <p className="mono-label">Publications</p>
          <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-ink3">
            Empty by design. A citation is only added once the work exists and can
            be checked independently.
          </p>
        </div>
      </Section>

      <Section
        id="method"
        index="03"
        label="Method"
        title="How experiments are recorded."
        lede={
          <p>
            The same four fields appear for every investigation: question, method,
            result, limitation. A result without a limitation is treated as
            incomplete.
          </p>
        }
      >
        <ol className="mt-12 grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              index: "01",
              title: "Question",
              body: "What would change our mind, stated before the experiment runs.",
            },
            {
              index: "02",
              title: "Method",
              body: "Setup, inputs and measurement, specific enough to repeat.",
            },
            {
              index: "03",
              title: "Result",
              body: "What was observed, including null and negative outcomes.",
            },
            {
              index: "04",
              title: "Limitation",
              body: "Where the result stops being trustworthy.",
            },
          ].map((item) => (
            <li key={item.index} className="bg-bg py-7 sm:px-5 sm:first:pl-0">
              <p className="mono-label">{item.index}</p>
              <h3 className="mt-3 text-xl text-ink">{item.title}</h3>
              <p className="mt-2 max-w-[32ch] text-sm leading-relaxed text-ink2">
                {item.body}
              </p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
