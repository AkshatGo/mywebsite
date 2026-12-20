import type { Project } from "@/types/content";

/**
 * Every fact below is taken from the project's own repository (README, tests,
 * audit notes) as of December 2026. Fields that have no verified source stay
 * null and are simply not rendered.
 */
export const projects: Project[] = [
  {
    slug: "muster",
    index: "01",
    title: "Muster",
    category: "AI safety / Agent infrastructure",
    disciplines: ["ai", "software"],
    summary:
      "An oversight layer for AI agents: a person signs the plan once, every action is enforced line by line, and planted fire drills prove the gates actually work.",
    year: "2026",
    status: "in-progress",
    tech: ["Python", "FastAPI", "PostgreSQL", "Redis", "MinIO", "MCP", "LiteLLM", "Docker", "Kubernetes"],
    links: {},
    contentStatus: "verified",
    featured: true,
    tests: 262,
    caseStudy: {
      problem:
        "Agents that handle money or customer data are usually guarded by approve-every-step prompts. People tire of them fast and click through, while static per-call rules miss anything they were not written for.",
      motivation:
        "Built for the INCURSION 2027 hackathon (GDG DIT, Rogue Protocol track) and continued as a real product: ask a person once, about the whole plan, then measure every check instead of assuming it works.",
      researchGap: null,
      architecture:
        "Before the agent reads any customer message, Muster builds a signed work order from trusted company records. Every agent action must match an unused, single-use line, which is then crossed off; anything new needs an amendment card bound to that exact action. Postgres with row-level security and an insert-only journal, Redis, MinIO, an API and a worker, deployable with Docker Compose, Render or Kubernetes. Agent, signer and auditor keys are separate, so an agent can never sign its own plan.",
      methodology:
        "Fire drills plant fake bad requests (never real money) and record which check caught them: the rules, the AI checker or a person. The muster eval command replays attacks the rules were never tuned against.",
      implementation:
        "Each line's id is also the payment's idempotency key, so nothing is paid twice, even across crashes. Approvals cannot be reused for a different amount. The audit trail is a verified SHA-256 hash chain. 262 automated tests.",
      results:
        "On the committed attack corpus Muster stopped 12 of 12 attacks with 6 review cards per 100 normal actions. Static per-call rules stopped 2 of 12; approve-every-step stopped none.",
      limitations:
        "The evaluation uses a simulated, tiring reviewer and a fixed corpus, not live users. The repository is private while the product is being built.",
      future: null,
    },
  },
  {
    slug: "pipelineiq",
    index: "02",
    title: "PipelineIQ",
    category: "AI / DevOps",
    disciplines: ["ai", "software"],
    summary:
      "AI-powered CI/CD failure intelligence: reads failing GitHub Actions runs, diagnoses them, scores the risk and proposes a fix that a person approves.",
    year: "2026",
    status: "in-progress",
    tech: ["Python", "FastAPI", "React", "TypeScript", "TanStack Query", "MongoDB", "GitHub Apps", "Turborepo"],
    links: { github: "https://github.com/AkshatGo/PipelineIQ" },
    contentStatus: "verified",
    featured: true,
    tests: 153,
    caseStudy: {
      problem:
        "When a CI pipeline fails, someone has to dig through logs, find the commit that broke it and write the fix by hand.",
      motivation: "Submitted to the KHacks 4.0 hackathon.",
      researchGap: null,
      architecture:
        "A Turborepo monorepo: a FastAPI service, a React + TanStack Query dashboard, and shared typed Python and TypeScript contracts. GitHub webhooks are verified by signature, deduplicated per delivery and normalised into eight indexed MongoDB collections.",
      methodology:
        "Only failed or timed-out runs are processed. Diagnosis diffs the failing commit against its parent; risk is scored from the real diff, the workspace's own thresholds and how often the same error signature failed before.",
      implementation:
        "GitHub OAuth with signed state, encrypted provider tokens and HttpOnly sessions. An LLM gateway falls back across providers behind a circuit breaker. Auto-fix may only edit files the commit changed (at most three) and passes a safety policy; approval opens a pull request on a new branch and nothing is ever merged automatically.",
      results:
        "153 tests behind lint, type-check and build gates in CI. A written production-readiness audit lists each fault found and whether it is fixed.",
      limitations:
        "Validation runs are created but not yet dispatched to GitHub Actions, Slack notifications have no backend, and sessions cannot yet be revoked server-side.",
      future: null,
    },
  },
  {
    slug: "workbench",
    index: "03",
    title: "Workbench",
    category: "Developer tools / AI agents",
    disciplines: ["software", "ai"],
    summary:
      "A desktop workspace where an AI agent proposes each change as a step card on a live map of your project, and you stay in charge of every commit.",
    year: "2026",
    status: "shipped",
    tech: ["TypeScript", "Electron", "React", "Node.js", "tree-sitter", "Git"],
    links: {
      // The old demo address (workbench-demo.vercel.app/demo/) returned 404 on
      // 2026-12-20 and the domain now serves another app, so it is not linked.
      github: "https://github.com/AkshatGo/workbench",
    },
    contentStatus: "verified",
    featured: true,
    tests: 190,
    caseStudy: {
      problem:
        "AI coding tools write hundreds of lines and ask you to click approve. When it breaks, or someone asks how it works, you cannot answer.",
      motivation: null,
      researchGap: null,
      architecture:
        "A sandboxed React renderer holds no keys and no Node access; all logic lives in a tested service in the Electron main process: a policy gate, agent adapters, a redaction hop, git checkpoints, the project map and cleanup. Tokens live in the OS keychain.",
      methodology: null,
      implementation:
        "Works with a built-in Claude agent or the CLI you already use (Claude Code, Codex, Gemini CLI, Aider, OpenCode). Every tool call is allowed, turned into a card, or blocked by a fail-closed policy. A local redaction hop strips API keys and .env values before any model call. tree-sitter maps Next.js, Express, FastAPI and Flask projects into pages, routes, tables and deploy targets. Every accepted step is an undoable git commit.",
      results:
        "A nine-workspace monorepo with about 190 tests running on Linux, macOS and Windows, signed installers for all three, and a browser demo of the real interface.",
      limitations: null,
      future: null,
    },
  },
  {
    slug: "labellens",
    index: "04",
    title: "LabelLens",
    category: "Computer vision / Health tech",
    disciplines: ["ai", "software"],
    summary:
      "Photograph a food label and get its FSSAI Indian Nutrition Rating, a personalised check and a compliance PDF, from an installable mobile web app.",
    year: "2026",
    status: "shipped",
    tech: ["Python", "FastAPI", "OpenCV", "Tesseract OCR", "MongoDB Atlas", "ReportLab", "JWT", "PWA"],
    links: {
      github: "https://github.com/AkshatGo/food-label-scanner-backend",
      demo: "https://labelens-lbzo.onrender.com",
    },
    contentStatus: "verified",
    featured: true,
    tests: 199,
    caseStudy: {
      problem:
        "Nutrition panels are hard to read and harder to compare. Shoppers need a quick, trustworthy rating, not another opaque health score.",
      motivation: null,
      researchGap: null,
      architecture:
        "A mobile-first PWA served by FastAPI. Scans go through OCR, nutrient extraction, the INR star formula and a four-condition personalisation rule engine, then into an owner-scoped shelf in MongoDB Atlas.",
      methodology:
        "A transparent, versioned rules and formula engine, deliberately not a health-verdict model. The rating is withheld when OCR confidence is low or a reading is unverified, instead of guessing.",
      implementation:
        "Camera capture, comparison, dietary preferences, PDF compliance reports, data export and account deletion. Authentication uses an HttpOnly cookie in the browser and a bearer JWT for API clients.",
      results:
        "Deployed on Render and verified end to end in production mode (real OCR scan to INR rating to compliance PDF). 199 tests.",
      limitations:
        "Runs on Render's free tier, so the first load after idle can take up to a minute.",
      future: null,
    },
  },
  {
    slug: "highlight-extractor",
    index: "05",
    title: "Highlight Extractor",
    category: "Speech AI / Media",
    disciplines: ["ai", "software"],
    summary:
      "Upload a two-hour podcast and get its best moments, ranked, with timestamps, transcript excerpts and the reason each was picked.",
    year: "2026",
    status: "shipped",
    tech: ["Python", "faster-whisper", "pyannote.audio", "Transformers", "librosa", "FastAPI", "Docker"],
    links: {
      github: "https://github.com/AkshatGo/highlight-extractor",
      demo: "https://highlight-extractor-thtb.onrender.com",
    },
    contentStatus: "verified",
    featured: true,
    tests: 79,
    caseStudy: {
      problem:
        "Cutting social clips from long audio means someone listens to the whole thing. That takes hours.",
      motivation: null,
      researchGap: null,
      architecture:
        "An async job API: upload, transcribe with faster-whisper, diarise speakers with pyannote, score, then rank. Progress is reported per stage, and webhooks fire on completion.",
      methodology:
        "Highlights are scored by fusing emotional peaks from a sentiment model, vocal energy shifts from librosa, keyword matches and strong reactions between speakers. Six keyword presets (tech, comedy, news, true crime, interview, default) plus custom keywords.",
      implementation:
        "Drag-and-drop web UI, rescoring with different weights, a CLI, and a Docker Compose setup. 79 tests.",
      results: null,
      limitations:
        "Speaker diarisation needs a Hugging Face token for the gated pyannote models.",
      future: null,
    },
  },
  {
    slug: "ibvap",
    index: "06",
    title: "IBVAP",
    category: "Computer vision / Edge AI",
    disciplines: ["ai", "embedded"],
    summary:
      "Intelligent Border Video Analytics Platform: edge-only AI for existing CCTV at border posts, built for poor bandwidth and alerts that can be trusted.",
    year: "2026",
    status: "shipped",
    tech: ["Python", "YOLOv8", "OpenCV", "FastAPI", "WebSockets", "Streamlit", "Docker"],
    links: { github: "https://github.com/AkshatGo/IBVAP_SOLUTION" },
    contentStatus: "verified",
    featured: true,
    tests: 162,
    caseStudy: {
      problem:
        "AI-CCTV platforms assume good bandwidth, good cameras and trust in every alert. Border posts have none of those three.",
      motivation: "Smart India Hackathon 2026, problem statement SIH26187.",
      researchGap: null,
      architecture:
        "Two tiers. The edge node runs detection, tracking, virtual fences, ANPR and signal-loss checks, and logs to a hash chain. Only compact event metadata goes upstream to a FastAPI REST and WebSocket backend; video never leaves the post.",
      methodology: null,
      implementation:
        "YOLOv8-nano detection, multi-object tracking with persistent ids, multi-zone fence intrusion, ANPR with multi-frame consensus voting, camera tamper detection and a SHA-256 tamper-evident event log. Streamlit demo and Docker deployment. 162 tests.",
      results: null,
      limitations:
        "MQTT, PostgreSQL persistence, role-based auth, Jetson/TensorRT optimisation and fine-tuned models are documented on the roadmap but not built yet.",
      future: null,
    },
  },
  {
    slug: "racksense",
    index: "07",
    title: "RackSense",
    category: "IoT / Retail",
    disciplines: ["embedded", "software"],
    summary:
      "A weight-sensing retail rack: load cells under each shelf, and a live dashboard that turns every settled drop into a sale, a restock or a theft alert.",
    year: "2026",
    status: "shipped",
    tech: ["Python", "FastAPI", "WebSockets", "SQLite", "ESP32"],
    links: {
      github: "https://github.com/AkshatGo/racksense",
      demo: "https://racksense.onrender.com",
    },
    contentStatus: "verified",
    featured: false,
    caseStudy: {
      problem:
        "Small shops cannot see stock or theft in real time without expensive cameras or RFID.",
      motivation: null,
      researchGap: null,
      architecture:
        "ESP32 controllers report rack weight; a FastAPI server runs the detection engine, stores events in SQLite and pushes alerts to every open dashboard over WebSockets. A simulator stands in for the hardware in the demo.",
      methodology:
        "A reading counts only when three samples agree within 90 g, so a hand on the shelf is ignored. Changes under 120 g are treated as drift. Removed grams divided by average item weight give an item estimate; a removal on an armed rack raises a theft alert and buzzes that rack.",
      implementation:
        "Owner and staff roles, taring, low-stock thresholds, and the alert log exported to Excel.",
      results: null,
      limitations:
        "Single shop, single process. Item counts remain estimates from average item weight until RFID or barcode confirmation is added.",
      future: null,
    },
  },
  {
    slug: "pqbench",
    index: "08",
    title: "pqbench",
    category: "Research / Cryptography",
    disciplines: ["research", "software"],
    summary:
      "Classical versus post-quantum cryptography, measured on one device, from single primitives up to a signed IoT-style transaction pipeline.",
    year: "2026",
    status: "experiment",
    tech: ["Python", "liboqs", "ML-KEM", "ML-DSA", "Falcon", "SLH-DSA", "AES-256-GCM"],
    links: { github: "https://github.com/AkshatGo/Cryptoreseacrh" },
    contentStatus: "verified",
    featured: false,
    caseStudy: {
      problem:
        "Post-quantum schemes are often compared from published numbers on different hardware. This measures them side by side, by the same method.",
      motivation: null,
      researchGap: null,
      architecture:
        "Layer one times key generation, signing, verification and encapsulation for ECDH/ECDSA P-256, ML-KEM, ML-DSA, Falcon and SLH-DSA. Layer two runs a device and a gateway over a real TCP socket: KEM key exchange, an AES-256-GCM channel, signed sensor transactions and Merkle-sealed blocks.",
      methodology:
        "Each operation is timed separately with warm-up discarded, garbage collection off, raw bytes in and out, and a self-test before timing. Every final table is generated from raw logs by script, never typed by hand.",
      implementation: null,
      results: null,
      limitations:
        "Measured on a general-purpose x86 laptop over loopback, so rankings and ratios matter, not absolute milliseconds for IoT hardware. Peak memory is not reported.",
      future: null,
    },
  },
];

export const featuredProjects: Project[] = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectsByDiscipline(discipline: string): Project[] {
  return projects.filter((project) =>
    project.disciplines.includes(discipline as Project["disciplines"][number]),
  );
}
