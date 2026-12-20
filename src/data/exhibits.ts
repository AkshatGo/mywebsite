import { projectsUsing } from "@/data/dossiers";
import type { Project } from "@/types/content";

/**
 * The exhibition hall at the end of the aisle: the core skills, one pedestal
 * each, with the projects that prove them. "First contact" stays a marked
 * blank until the owner writes it.
 */

export interface Exhibit {
  id: string;
  name: string;
  /** Stack names that count as evidence for this skill. */
  terms: string;
  color: string;
  firstContact: string | null;
  proof: Project[];
}

const definitions: Omit<Exhibit, "proof">[] = [
  { id: "python", name: "Python", terms: "Python", color: "#24324a", firstContact: null },
  { id: "speech", name: "Speech ML", terms: "faster-whisper / pyannote.audio / librosa", color: "#2f4a3a", firstContact: null },
  { id: "vision", name: "Computer Vision", terms: "OpenCV / YOLOv8 / Tesseract OCR", color: "#2f4a3a", firstContact: null },
  { id: "agents", name: "LLM Systems & Agents", terms: "LiteLLM / MCP", color: "#2f4a3a", firstContact: null },
  { id: "backend", name: "FastAPI Backends", terms: "FastAPI", color: "#24324a", firstContact: null },
  { id: "frontend", name: "TypeScript & React", terms: "TypeScript / React", color: "#24324a", firstContact: null },
  { id: "crypto", name: "Applied Cryptography", terms: "liboqs / ML-KEM / AES-256-GCM", color: "#6b5a2e", firstContact: null },
  { id: "iot", name: "Embedded & IoT", terms: "ESP32", color: "#5c2e22", firstContact: null },
];

export const exhibits: Exhibit[] = definitions.map((definition) => ({
  ...definition,
  proof: projectsUsing(definition.terms),
}));
