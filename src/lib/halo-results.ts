// Source records supplied by the team, kept verbatim.
export interface HaloContextLine {
  label: string;
  value: string;
}

export interface HaloResult {
  name: string;
  track: string;
  model: string;
  gpu: string;
  row: string;
  category: string;
  baseline: number;
  candidate: number;
  unit: string;
  gain_percent: number;
  repeats_per_side: number;
  submission_sha: string;
  public_branch: string;
  writeup: string;
  /** Exact command this card shows and copies; defaults to the plain measure command for the row. */
  command?: string;
  /** Note shown beside the commit, e.g. a draft revision that is not yet publicly verified. */
  commit_note?: string;
  /** Whether the code and writeup targets are provisional rather than public. */
  link_status?: "public" | "provisional";
  /** Extra measured context lines shown in this card's details. */
  context_lines?: ReadonlyArray<HaloContextLine>;
  worker_seconds_saved?: number;
}

export const HALO_RESULTS: ReadonlyArray<HaloResult> = [
  {
    "name": "Qwen3 4B",
    "track": "opt-hf",
    "model": "Qwen/Qwen3-4B-Instruct-2507",
    "gpu": "H100",
    "row": "qwen3-4b-tokenization-cpu16",
    "category": "tokenization",
    "baseline": 2_617_984.2,
    "candidate": 36_165_513.7,
    "unit": "text-tokens/s",
    "gain_percent": 1281.43,
    "repeats_per_side": 3,
    "submission_sha": "bbc56278fd5f7ed664d6910ccac46cfc91246731",
    "public_branch": "https://github.com/kangyishuai/halo/tree/bbc56278fd5f7ed664d6910ccac46cfc91246731",
    "writeup": "https://huggingface.co/spaces/kang0110/halo-qwen3-parallel-text",
    "command": "HALO_ARROW_TEXT_BAKE=1 HALO_DIRECT_TEXT_PARQUET=1 HALO_OVERLAP_TEXT=1 HALO_PARALLEL_PAGES=1 python scripts/benchmarks/reference/compare.py measure qwen3-4b-tokenization-cpu16",
    "worker_seconds_saved": 36.3,
    "context_lines": [
      {
        "label": "Measured median wall time",
        "value": "59.6 → 23.3 s"
      }
    ],
    "link_status": "public"
  },
  {
    "name": "Mistral Small 4",
    "track": "opt-mistral",
    "model": "mistralai/Mistral-Small-4-119B-2603",
    "gpu": "H100",
    "row": "mistral-small-4-data-processing-cpu16",
    "category": "data-processing",
    "baseline": 3275.6,
    "candidate": 13_178.7,
    "unit": "rows/s",
    "gain_percent": 302.33,
    "repeats_per_side": 3,
    "submission_sha": "d64a15319aebbc5a85ad1d8ec469b88ca59ddd46",
    "public_branch": "https://github.com/kangyishuai/halo/tree/d64a15319aebbc5a85ad1d8ec469b88ca59ddd46",
    "writeup": "https://huggingface.co/spaces/kang0110/halo-opt-mistral-batches",
    "command": "HALO_ARROW_TEXT_BAKE=1 HALO_DIRECT_TEXT_PARQUET=1 python scripts/benchmarks/reference/compare.py measure mistral-small-4-data-processing-cpu16",
    "worker_seconds_saved": 22.9,
    "context_lines": [
      {
        "label": "Measured median wall time",
        "value": "45.3 → 22.4 s"
      },
      {
        "label": "Empty-cache wall time",
        "value": "81.27 → 58.28 s"
      }
    ],
    "link_status": "public"
  },
  {
    "name": "Muse Glimmer 30B",
    "track": "opt-meta",
    "model": "meta-models/Muse-Glimmer-30B",
    "gpu": "H100",
    "row": "muse-glimmer-30b-data-processing-cpu16",
    "category": "data-processing",
    "baseline": 3060.9,
    "candidate": 13_345.8,
    "unit": "rows/s",
    "gain_percent": 336.01,
    "repeats_per_side": 3,
    "submission_sha": "caf4f2074ba338809591d40ed544e98e026b9dc4",
    "public_branch": "https://github.com/kangyishuai/halo/tree/caf4f2074ba338809591d40ed544e98e026b9dc4",
    "writeup": "https://huggingface.co/spaces/kang0110/halo-glimmer-arrow-text",
    "command": "HALO_ARROW_TEXT_BAKE=1 HALO_DIRECT_TEXT_PARQUET=1 python scripts/benchmarks/reference/compare.py measure muse-glimmer-30b-data-processing-cpu16",
    "worker_seconds_saved": 25.6,
    "context_lines": [
      {
        "label": "Measured median wall time",
        "value": "48.5 → 22.9 s"
      },
      {
        "label": "Empty-cache wall time",
        "value": "84.34 → 58.22 s"
      }
    ],
    "link_status": "public"
  },
  {
    "name": "Inkling 2 Small",
    "track": "opt-inkling",
    "model": "thinkingmachines/Inkling-2-Small",
    "gpu": "H100",
    "row": "inkling2-small-tokenization-cpu16",
    "category": "tokenization",
    "baseline": 3_223_306.0,
    "candidate": 28_697_288.5,
    "unit": "text-tokens/s",
    "gain_percent": 790.31,
    "repeats_per_side": 3,
    "submission_sha": "e00204412f24b52cd057983887b42376074baa26",
    "public_branch": "https://github.com/kangyishuai/halo/tree/e00204412f24b52cd057983887b42376074baa26",
    "writeup": "https://huggingface.co/spaces/kang0110/halo-inkling-parallel-text",
    "command": "HALO_ARROW_TEXT_BAKE=1 HALO_DIRECT_TEXT_PARQUET=1 HALO_OVERLAP_TEXT=1 HALO_PARALLEL_PAGES=1 python scripts/benchmarks/reference/compare.py measure inkling2-small-tokenization-cpu16",
    "worker_seconds_saved": 31.7,
    "context_lines": [
      {
        "label": "Measured median wall time",
        "value": "54.4 → 22.7 s"
      }
    ],
    "link_status": "public"
  }
];

/**
 * Candidate throughput indexed so the baseline is 100.
 * @param r - result record
 * @returns indexed candidate throughput
 */
export function indexedThroughput(r: HaloResult): number {
  return (r.candidate / r.baseline) * 100;
}

/**
 * One-line command that re-runs a row's measurement in the public Halo image.
 * A record may carry its own exact command; otherwise the plain measure command
 * for its reference-row id is used.
 * @param r - result record
 * @returns shell command using the record's reference-row id
 */
export function reproduceCommand(r: HaloResult): string {
  return r.command ?? `python scripts/benchmarks/reference/compare.py measure ${r.row}`;
}

/**
 * Shared linear axis maximum, rounded up to a tidy step.
 * @param values - values plotted on the axis
 * @returns axis maximum
 */
export function niceAxisMax(values: ReadonlyArray<number>): number {
  const max = Math.max(...values, 0);
  if (max <= 0) {
    return 1;
  }
  const mag = 10 ** Math.floor(Math.log10(max));
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((s) => s * mag >= max) ?? 10;
  return step * mag;
}
