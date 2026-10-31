import type { Laboratory } from "@/types/content";

/**
 * The four laboratories are derived directly from the positioning in the brief.
 * They are entry points into the work — not claims about specific tooling.
 */
export const laboratories: Laboratory[] = [
  {
    id: "software",
    index: "L1",
    name: "Software Engineering",
    short: "Systems that hold up",
    description:
      "Software built to be understood, maintained and trusted — from interface behaviour to the structure underneath it.",
    focus: ["Application engineering", "Systems design", "Interfaces"],
  },
  {
    id: "ai",
    index: "L2",
    name: "AI & Machine Learning",
    short: "Intelligence, examined",
    description:
      "Work at the intersection of models and people: what intelligent systems can do, and what they should not claim to do.",
    focus: ["Applied ML", "Human–computer interaction", "Evaluation"],
  },
  {
    id: "research",
    index: "L3",
    name: "Research & Experimentation",
    short: "Questions, measured",
    description:
      "Benchmarks, prototypes and structured investigations. The aim is evidence, not adjectives.",
    focus: ["Benchmarking", "Applied cryptography", "Methodology"],
  },
  {
    id: "embedded",
    index: "L4",
    name: "Prototyping & Embedded",
    short: "Software meets physical",
    description:
      "Hardware-aware prototypes where sensing, actuation and software have to agree with the real world.",
    focus: ["Embedded systems", "Sensing", "Automation"],
  },
];
