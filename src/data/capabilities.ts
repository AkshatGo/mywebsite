import type { CapabilityGroup } from "@/types/content";

/**
 * Every tool listed here is used in at least one public project.
 */
export const capabilityGroups: CapabilityGroup[] = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Java", "SQL"],
  },
  {
    label: "ML & AI",
    items: [
      "PyTorch",
      "Hugging Face Transformers",
      "faster-whisper",
      "pyannote.audio",
      "YOLOv8",
      "OpenCV",
      "Tesseract OCR",
      "librosa",
      "NLTK & spaCy",
      "LLM gateways & MCP",
    ],
  },
  {
    label: "Engineering",
    items: [
      "FastAPI & WebSockets",
      "React & Next.js",
      "Electron",
      "MongoDB & PostgreSQL",
      "Redis & Celery",
      "Docker",
      "GitHub Actions CI",
      "Render & Vercel",
    ],
  },
];

export const interests = [
  "AI agent safety",
  "Speech & vision ML",
  "Developer tools",
  "Applied cryptography",
  "Edge AI & IoT",
];
