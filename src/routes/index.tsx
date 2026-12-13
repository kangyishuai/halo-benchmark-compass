import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { HALO_RESULTS, indexedThroughput, niceAxisMax, reproduceCommand } from "../lib/halo-results";
import type { HaloResult } from "../lib/halo-results";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Halo optimization results — team measurements" },
      { name: "description", content: "Before/after throughput for public Halo optimization submissions, measured by the team." },
      { property: "og:title", content: "Halo optimization results — team measurements" },
      { property: "og:description", content: "Before/after throughput for public Halo optimization submissions, measured by the team." },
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
    <main className="mx-auto max-w-5xl px-[min(4vw,1.5rem)] py-10 [overflow-wrap:anywhere]">
      <header className="border-b pb-6">
        <p className="text-sm font-medium text-primary">Halo optimization race · team lead @kangyishuai</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Halo optimization results, before and after</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Each benchmark ran on 16 pinned CPU cores. The H100 was present but idle. These are{" "}
          <strong className="text-foreground">measurements by the team</strong>. The organizer will rerun the benchmarks.
        </p>
      </header>

      <section aria-labelledby="pick" className="mt-8">
        <h2 id="pick" className="text-lg font-semibold">Choose a model</h2>
        <div
          role="radiogroup"
          aria-labelledby="pick"
          onKeyDown={onRadioKey}
          className="mt-3 grid grid-cols-1 gap-2 min-[375px]:grid-cols-2 sm:grid-cols-4"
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
              className="min-w-0 [overflow-wrap:anywhere] rounded-lg border bg-card px-3 py-2 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring aria-checked:border-primary aria-checked:bg-accent"
            >
              <span className="block font-semibold">{r.name}</span>
              <span className="block text-xs text-muted-foreground">+{r.gain_percent}% · {r.category}</span>
            </button>
          ))}
        </div>
      </section>

      {record !== undefined && <Detail key={record.track} r={record} />}
      {HALO_RESULTS.length > 1 && <Comparison selected={selected} onSelect={setSelected} />}
    </main>
  );
}

function Detail({ r }: { r: HaloResult }) {
  const max = niceAxisMax([r.baseline, r.candidate]);
  const ticks = [0, 0.5, 1].map((t) => t * max);
  const bars = [
    { label: "Before (baseline)", value: r.baseline, cls: "bg-muted-foreground/60" },
    { label: "After (candidate)", value: r.candidate, cls: "bg-primary" },
  ];
  return (
    <section aria-live="polite" aria-labelledby="detail" className="mt-8 grid min-w-0 gap-6 rounded-xl border bg-card p-[min(4vw,1.25rem)] grid-cols-[repeat(auto-fit,minmax(min(100%,25rem),1fr))]">
      <div className="min-w-0">
        <h2 id="detail" className="text-lg font-semibold">{r.name}: +{r.gain_percent}% throughput</h2>
        <p className="text-sm text-muted-foreground">
          Both bars start at zero. Compare values within one model and workload.
        </p>
        <figure className="mt-4">
          <div className="space-y-4" role="img" aria-label={`Before ${fmt(r.baseline)} ${r.unit}, after ${fmt(r.candidate)} ${r.unit}`}>
            {bars.map((b) => (
              <div key={b.label}>
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-1 [overflow-wrap:anywhere] text-sm">
                  <span>{b.label}</span>
                  <span className="whitespace-nowrap font-mono tabular-nums">{fmt(b.value)}</span>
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
                data-interior={i !== 0 && i !== ticks.length - 1}
                className="absolute whitespace-nowrap font-mono tabular-nums data-[interior=true]:hidden md:data-[interior=true]:inline"
                style={{ left: `${(t / max) * 100}%`, transform: i === 0 ? "none" : i === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
              >
                {fmt(t)}
              </span>
            ))}
          </div>
          <figcaption className="mt-1 text-center text-sm font-medium">Throughput ({r.unit})</figcaption>
        </figure>
        {r.worker_seconds_saved !== undefined && (
          <aside className="mt-5 border-l-4 border-primary bg-muted/60 p-4" data-worker-delta={r.track}>
            <p className="text-sm font-medium text-muted-foreground">
              {r.worker_seconds_saved >= 0 ? "Time saved per launch" : "Extra time per launch"}
            </p>
            <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
              {fmt(Math.abs(r.worker_seconds_saved))} s
            </p>
            <p className="mt-2 text-sm">
              Difference between median worker times from start to exit, including setup and checks.
              Downloads are separate. Training time was not measured here.
            </p>
          </aside>
        )}
      </div>
      <dl className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 [overflow-wrap:anywhere] text-sm sm:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <dt className="text-muted-foreground">Model</dt><dd className="break-all font-mono">{r.model}</dd>
        <dt className="text-muted-foreground">Track</dt><dd className="font-mono">{r.track}</dd>
        <dt className="text-muted-foreground">Hardware</dt><dd>{r.gpu}-equipped node, pinned CPU workload</dd>
        <dt className="text-muted-foreground">Repeats</dt><dd>{r.repeats_per_side} per side</dd>
        {r.context_lines !== undefined &&
          r.context_lines.map((line) => (
            <Fragment key={line.label}>
              <dt className="text-muted-foreground">{line.label}</dt>
              <dd className="font-mono tabular-nums">{line.value}</dd>
            </Fragment>
          ))}
        <dt className="text-muted-foreground">Reference row</dt><dd className="break-all font-mono">{r.row}</dd>
        <dt className="text-muted-foreground">Public commit</dt>
        <dd className="break-all font-mono">
          {r.submission_sha}
          {r.commit_note !== undefined && (
            <span className="mt-1 block break-normal font-sans text-xs font-medium text-muted-foreground">{r.commit_note}</span>
          )}
        </dd>
        <dt className="text-muted-foreground">Links</dt>
        <dd className="flex flex-col gap-1">
          <a className="text-primary underline underline-offset-2" href={r.public_branch} target="_blank" rel="noreferrer">
            {r.link_status === "provisional" ? "Code (provisional, GitHub)" : "Public code (GitHub)"}
          </a>
          <a className="text-primary underline underline-offset-2" href={r.writeup} target="_blank" rel="noreferrer">
            {r.link_status === "provisional" ? "Writeup (provisional, Hugging Face)" : "Writeup (Hugging Face)"}
          </a>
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
    <div className="min-w-0 col-span-full">
      <h3 className="text-sm font-semibold">Reproduce in the public Halo image</h3>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <code
          ref={codeRef}
          className="block min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg border bg-muted px-3 py-2 font-mono text-xs"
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
        Each row sets its own baseline to 100. A value of 200 means twice that baseline throughput. The workloads use different units.
      </p>
      <div className="mt-4 space-y-3" aria-hidden="true">
        {HALO_RESULTS.map((r, i) => (
          <div key={r.row} className="grid min-w-0 grid-cols-1 items-center gap-2 [overflow-wrap:anywhere] text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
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
          <caption className="sr-only">Exact values for the displayed submissions, measured by the team</caption>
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
