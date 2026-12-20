"use client";

import { useEffect, useState } from "react";

import type { CommitRecord } from "@/data/evidence";

/**
 * The commit record for a case: the snapshot taken from the repository, plus
 * a live check against GitHub when the folder is opened. If the live check
 * fails (offline, rate limit), the snapshot stands on its own.
 */

interface LiveCommit {
  sha: string;
  date: string;
  subject: string;
}

type LiveState = { status: "checking" } | { status: "done"; latest: LiveCommit } | { status: "unavailable" };

const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function formatDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : formatter.format(date);
}

function isCommitList(value: unknown): value is { sha: string; commit: { committer: { date: string }; message: string } }[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  const first: unknown = value[0];
  return (
    typeof first === "object" &&
    first !== null &&
    "sha" in first &&
    "commit" in first &&
    typeof (first as { commit: { committer?: { date?: unknown } } }).commit?.committer?.date === "string"
  );
}

function useLatestCommit(repo: string): LiveState {
  const [state, setState] = useState<LiveState>({ status: "checking" });
  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: unknown) => {
        if (!isCommitList(data)) throw new Error("unexpected response");
        const [first] = data;
        if (!first) throw new Error("empty");
        setState({
          status: "done",
          latest: {
            sha: first.sha.slice(0, 7),
            date: first.commit.committer.date,
            subject: first.commit.message.split("\n")[0] ?? "",
          },
        });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ status: "unavailable" });
      });
    return () => controller.abort();
  }, [repo]);
  return state;
}

/** One mark per day from the first commit to the last; darker means more commits. */
function ActivityStrip({ record }: { record: CommitRecord }) {
  const first = new Date(`${record.first}T12:00:00Z`).getTime();
  const last = new Date(`${record.last}T12:00:00Z`).getTime();
  const span = Math.max(1, Math.round((last - first) / 86_400_000) + 1);
  const days = Math.min(span, 120);
  const step = span / days;
  const peak = Math.max(...Object.values(record.byDay));
  const cells = Array.from({ length: days }, (_, index) => {
    let count = 0;
    for (let offset = Math.floor(index * step); offset < Math.floor((index + 1) * step); offset += 1) {
      const key = new Date(first + offset * 86_400_000).toISOString().slice(0, 10);
      count += record.byDay[key] ?? 0;
    }
    return count;
  });
  return (
    <div className="mt-3" aria-hidden="true">
      <div className="flex h-5 items-end gap-px">
        {cells.map((count, index) => (
          <span
            key={index}
            className="min-w-px flex-1 bg-ink"
            style={{ height: count ? `${30 + (count / peak) * 70}%` : "8%", opacity: count ? 0.35 + (count / peak) * 0.65 : 0.15 }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[0.75rem] text-ink3">
        <span>{formatDate(record.first)}</span>
        <span>{formatDate(record.last)}</span>
      </div>
    </div>
  );
}

export function CommitLedger({ record }: { record: CommitRecord }) {
  const live = useLatestCommit(record.repo);
  const newer = live.status === "done" && live.latest.date.slice(0, 10) > record.last;

  return (
    <div>
      <p className="text-ink2">
        <span className="font-mono text-ink">{record.total}</span> commits on {record.branch} over{" "}
        <span className="font-mono text-ink">{record.activeDays}</span> working {record.activeDays === 1 ? "day" : "days"}.
      </p>
      <ActivityStrip record={record} />
      <ol className="mt-4 divide-y divide-line border-y border-line">
        {record.recent.slice(0, 5).map((commit) => (
          <li key={commit.sha} className="grid grid-cols-[4.5rem_1fr] gap-x-3 py-1.5 text-[0.875rem] leading-snug">
            <a
              href={`https://github.com/${record.repo}/commit/${commit.sha}`}
              target="_blank"
              rel="noreferrer noopener"
              className="font-mono text-ink2 underline decoration-line underline-offset-2 hover:text-ink"
            >
              {commit.sha}
            </a>
            <span className="text-ink">
              {commit.subject}
              <span className="ml-2 font-mono text-[0.75rem] text-ink3">{formatDate(commit.date)}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 font-mono text-[0.75rem] text-ink3" aria-live="polite">
        {live.status === "checking" && "Checking GitHub for newer commits…"}
        {live.status === "unavailable" && "Couldn't reach GitHub just now; this is the record as filed."}
        {live.status === "done" &&
          (newer
            ? `Checked just now: newer commit ${live.latest.sha} on ${formatDate(live.latest.date)}, "${live.latest.subject}".`
            : `Checked just now: latest commit is ${live.latest.sha}, ${formatDate(live.latest.date)}.`)}
      </p>
    </div>
  );
}
