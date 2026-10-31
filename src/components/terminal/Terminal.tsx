"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { runCommand, type TerminalLink } from "@/lib/terminal-commands";
import { cn } from "@/lib/cn";

interface Entry {
  id: number;
  kind: "input" | "output";
  lines: string[];
  links?: TerminalLink[];
}

const WELCOME_LINES = [
  "akshat-workspace 0.1 — static session",
  'type "help" to see what exists',
];

const QUICK_COMMANDS = ["help", "projects", "skills", "contact"];

export function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [historyIndex, setHistoryIndex] = useState(-1);
  const nextId = useRef(1);
  const history = useRef<string[]>([]);
  const transcript = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = transcript.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [entries]);

  const append = (raw: string) => {
    const value = raw.trim();
    if (value.length === 0) return;

    const result = runCommand(value);

    if (result.clear) {
      setEntries([]);
      setInput("");
      setHistoryIndex(-1);
      return;
    }

    history.current = [...history.current, value];
    setHistoryIndex(-1);
    setInput("");
    setEntries((previous) => [
      ...previous,
      { id: nextId.current++, kind: "input", lines: [value] },
      {
        id: nextId.current++,
        kind: "output",
        lines: result.lines,
        links: result.links,
      },
    ]);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const items = history.current;

    if (event.key === "ArrowUp" && items.length > 0) {
      event.preventDefault();
      const nextIndex = Math.min(historyIndex + 1, items.length - 1);
      setHistoryIndex(nextIndex);
      setInput(items[items.length - 1 - nextIndex] ?? "");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setInput(nextIndex < 0 ? "" : (items[items.length - 1 - nextIndex] ?? ""));
      return;
    }

    if (event.key === "Escape") {
      setInput("");
      setHistoryIndex(-1);
    }
  };

  return (
    <div className="border border-line bg-[#0d0d0c]">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2.5">
        <p className="mono-label">akshat@workspace — /portfolio</p>
        <p className="mono-label">bash</p>
      </div>

      <div
        ref={transcript}
        className="max-h-[320px] min-h-[220px] overflow-y-auto px-4 py-4 font-mono text-[12px] leading-relaxed"
        aria-live="polite"
        aria-label="Terminal output"
      >
        <div className="space-y-0.5 text-ink3">
          {WELCOME_LINES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        {entries.map((entry) =>
          entry.kind === "input" ? (
            <p key={entry.id} className="mt-3 flex gap-2 text-ink">
              <span aria-hidden="true" className="text-ink3">
                $
              </span>
              {entry.lines.join(" ")}
            </p>
          ) : (
            <div key={entry.id} className="mt-1 space-y-0.5">
              {entry.lines.map((line, index) => (
                <p key={`${entry.id}-${index}`} className="text-ink2">
                  {line}
                </p>
              ))}

              {entry.links && entry.links.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {entry.links.map((link) =>
                    link.href.startsWith("http") ? (
                      <li key={`${entry.id}-${link.href}`}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
                        >
                          {link.label}
                          <ArrowUpRight aria-hidden="true" className="size-3" />
                        </a>
                      </li>
                    ) : (
                      <li key={`${entry.id}-${link.href}`}>
                        <Link
                          href={link.href}
                          className="inline-flex items-center gap-1 text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
                        >
                          {link.label}
                          <ArrowUpRight aria-hidden="true" className="size-3" />
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </div>
          ),
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2">
        {QUICK_COMMANDS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => append(command)}
            className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink3 transition-colors hover:border-linestrong hover:text-ink"
          >
            {command}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          append(input);
        }}
        className="flex items-center gap-2 border-t border-line px-4 py-3"
      >
        <label htmlFor="terminal-input" className="sr-only">
          Terminal command
        </label>
        <span aria-hidden="true" className="font-mono text-[12px] text-ink3">
          $
        </span>
        <input
          id="terminal-input"
          name="command"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="type a command"
          className={cn(
            "min-h-9 flex-1 bg-transparent font-mono text-[12px] text-ink",
            "placeholder:text-ink3/60 focus:outline-none",
          )}
        />
        <button
          type="submit"
          className="mono-label border border-line px-2.5 py-1.5 transition-colors hover:border-linestrong hover:text-ink"
        >
          Enter
        </button>
      </form>
    </div>
  );
}
