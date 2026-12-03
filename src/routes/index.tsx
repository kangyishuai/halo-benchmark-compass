import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { HALO_RESULTS, indexedThroughput, niceAxisMax, reproduceCommand } from "../lib/halo-results";
import type { HaloResult } from "../lib/halo-results";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Halo optimization results — team measurements" },
      { name: "description", content: "Before/after throughput for four public Halo optimization submissions, measured by the team." },
      { property: "og:title", content: "Halo optimization results — team measurements" },
      { property: "og:description", content: "Before/after throughput for four public Halo optimization submissions, measured by the team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const fmt = (n: number): string => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

function Index() {
  const [selected, setSelected] = useState(0);
  const record = HALO_RESULTS[selected] ?? HALO_RESULTS[0];

  function onRadioKey(e: KeyboardEvent<HTMLDivElement>): void {
    const n = HALO_RESULTS.length;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      next = (selected + 1) % n;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      next = (selected - 1 + n) % n;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = n - 1;
    }
    if (next !== null) {
      e.preventDefault();
      setSelected(next);
      document.querySelector<HTMLElement>(`#model-${next}`)?.focus();
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="border-b pb-6">
        <p className="text-sm font-medium text-primary">Halo optimization race · team lead @kangyishuai</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Four submissions, before and after</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Pinned CPU workloads (16 cores) on H100-equipped nodes. All numbers are{" "}
          <strong className="text-foreground">measurements by the team</strong>; the race organizer runs its own
          independent evaluation, which may differ.
        </p>
      </header>

      <section aria-labelledby="pick" className="mt-8">
        <h2 id="pick" className="text-lg font-semibold">Choose a model</h2>
        <div
          role="radiogroup"
          aria-labelledby="pick"
          onKeyDown={onRadioKey}
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {HALO_RESULTS.map((r, i) => (
            <button
              key={r.row}
              id={`model-${i}`}
              type="button"
              role="radio"
              aria-checked={i === selected}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => {
                setSelected(i);
              }}
              className="rounded-lg border bg-card px-3 py-2 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring aria-checked:border-primary aria-checked:bg-accent"
            >
              <span className="block font-semibold">{r.name}</span>
              <span className="block text-xs text-muted-foreground">+{r.gain_percent}% · {r.category}</span>
            </button>
          ))}
        </div>
      </section>

      {record !== undefined && <Detail r={record} />}
      <Comparison selected={selected} onSelect={setSelected} />
    </main>
  );
}

function Detail({ r }: { r: HaloResult }) {
  const max = niceAxisMax([r.baseline, r.candidate]);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const bars = [
    { label: "Before (baseline)", value: r.baseline, cls: "bg-muted-foreground/60" },
    { label: "After (candidate)", value: r.candidate, cls: "bg-primary" },
  ];
  return (
    <section aria-live="polite" aria-labelledby="detail" className="mt-8 grid gap-6 rounded-xl border bg-card p-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0">
        <h2 id="detail" className="text-lg font-semibold">{r.name}: +{r.gain_percent}% throughput</h2>
        <p className="text-sm text-muted-foreground">Linear scale from 0, shared by both bars.</p>
        <figure className="mt-4">
          <div className="space-y-4" role="img" aria-label={`Before ${fmt(r.baseline)} ${r.unit}, after ${fmt(r.candidate)} ${r.unit}`}>
            {bars.map((b) => (
              <div key={b.label}>
                <div className="flex justify-between gap-2 text-sm">
                  <span>{b.label}</span>
                  <span className="font-mono tabular-nums">{fmt(b.value)}</span>
                </div>
                <div className="mt-1 h-8 rounded bg-muted">
                  <div className={`h-8 rounded ${b.cls}`} style={{ width: `${(b.value / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="relative mt-2 h-5 text-xs text-muted-foreground">
            {ticks.map((t, i) => (
              <span
                key={t}
                className="absolute font-mono tabular-nums"
                style={{ left: `${(t / max) * 100}%`, transform: i === 0 ? "none" : i === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
              >
                {fmt(t)}
              </span>
            ))}
          </div>
          <figcaption className="mt-1 text-center text-sm font-medium">Throughput ({r.unit})</figcaption>
        </figure>
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">Model</dt><dd className="break-all font-mono">{r.model}</dd>
        <dt className="text-muted-foreground">Track</dt><dd className="font-mono">{r.track}</dd>
        <dt className="text-muted-foreground">Hardware</dt><dd>{r.gpu}-equipped node, pinned CPU workload</dd>
        <dt className="text-muted-foreground">Repeats</dt><dd>{r.repeats_per_side} per side</dd>
        <dt className="text-muted-foreground">Reference row</dt><dd className="break-all font-mono">{r.row}</dd>
        <dt className="text-muted-foreground">Commit</dt><dd className="break-all font-mono">{r.submission_sha}</dd>
        <dt className="text-muted-foreground">Links</dt>
        <dd className="flex flex-col gap-1">
          <a className="text-primary underline underline-offset-2" href={r.public_branch} target="_blank" rel="noreferrer">Public code (GitHub)</a>
          <a className="text-primary underline underline-offset-2" href={r.writeup} target="_blank" rel="noreferrer">Writeup (Hugging Face)</a>
        </dd>
        <dt className="text-muted-foreground">Source</dt><dd>Measured by the team</dd>
      </dl>
      <ReproduceCommand r={r} />
    </section>
  );
}

function ReproduceCommand({ r }: { r: HaloResult }) {
  const command = reproduceCommand(r);
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");
  const codeRef = useRef<HTMLElement | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  function selectCommand(): void {
    const node = codeRef.current;
    const selection = window.getSelection();
    if (node === null || selection === null) {
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function resetLater(): void {
    if (timer.current !== null) {
      clearTimeout(timer.current);
    }
    timer.current = window.setTimeout(() => {
      setStatus("idle");
    }, 2500);
  }

  async function copy(): Promise<void> {
    let written = false;
    if (navigator.clipboard !== undefined) {
      try {
        await navigator.clipboard.writeText(command);
        written = true;
      } catch {
        written = false;
      }
    }
    if (written) {
      setStatus("copied");
    } else {
      selectCommand();
      setStatus("selected");
    }
    resetLater();
  }

  return (
    <div className="min-w-0 lg:col-span-2">
      <h3 className="text-sm font-semibold">Reproduce in the public Halo image</h3>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code
          ref={codeRef}
          className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border bg-muted px-3 py-2 font-mono text-xs"
        >
          {command}
        </code>
        <button
          type="button"
          onClick={() => {
            void copy();
          }}
          className="shrink-0 rounded-lg border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          {status === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-1 min-h-4 text-xs text-muted-foreground">
        {status === "selected" ? "Copying is blocked here, so the command is selected — press Ctrl+C or Cmd+C." : ""}
      </p>
    </div>
  );
}

function Comparison({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const indexed = HALO_RESULTS.map((r) => indexedThroughput(r));
  const max = niceAxisMax(indexed);
  return (
    <section aria-labelledby="all" className="mt-10">
      <h2 id="all" className="text-lg font-semibold">All models, indexed throughput</h2>
      <p className="text-sm text-muted-foreground">
        Units differ between rows, so only the index is compared: baseline = 100 in each row. Linear scale from 0.
      </p>
      <div className="mt-4 space-y-3" aria-hidden="true">
        {HALO_RESULTS.map((r, i) => (
          <div key={r.row} className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
            <span className={i === selected ? "font-semibold" : ""}>{r.name}</span>
            <div className="relative h-6 rounded bg-muted">
              <div className={`h-6 rounded ${i === selected ? "bg-primary" : "bg-primary/40"}`} style={{ width: `${((indexed[i] ?? 0) / max) * 100}%` }} />
              <div className="absolute inset-y-0 border-l-2 border-dashed border-foreground/50" style={{ left: `${(100 / max) * 100}%` }} />
            </div>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Dashed line = baseline (100). Axis 0–{fmt(max)}.</p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[44rem] text-sm">
          <caption className="sr-only">Exact values for all four submissions, measured by the team</caption>
          <thead className="bg-muted text-left">
            <tr>
              <th scope="col" className="p-3">Model</th>
              <th scope="col" className="p-3 text-right">Baseline</th>
              <th scope="col" className="p-3 text-right">Candidate</th>
              <th scope="col" className="p-3">Unit</th>
              <th scope="col" className="p-3 text-right">Gain</th>
              <th scope="col" className="p-3 text-right">Index</th>
              <th scope="col" className="p-3">Repeats</th>
            </tr>
          </thead>
          <tbody>
            {HALO_RESULTS.map((r, i) => (
              <tr key={r.row} className={`border-t ${i === selected ? "bg-accent" : ""}`}>
                <th scope="row" className="p-3 text-left">
                  <button
                    type="button"
                    aria-pressed={i === selected}
                    onClick={() => {
                      onSelect(i);
                    }}
                    className="rounded font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {r.name}
                  </button>
                </th>
                <td className="p-3 text-right font-mono tabular-nums">{r.baseline}</td>
                <td className="p-3 text-right font-mono tabular-nums">{r.candidate}</td>
                <td className="p-3 font-mono">{r.unit}</td>
                <td className="p-3 text-right tabular-nums">+{r.gain_percent}%</td>
                <td className="p-3 text-right tabular-nums">{(indexed[i] ?? 0).toFixed(2)}</td>
                <td className="p-3">{r.repeats_per_side}/side</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="mt-8 text-xs text-muted-foreground">
        Team lead @kangyishuai. Team measurements only; not the organizer's independent evaluation.
      </footer>
    </section>
  );
}
