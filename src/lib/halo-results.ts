// Source records supplied by the team, kept verbatim.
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
}

export const HALO_RESULTS: ReadonlyArray<HaloResult> = [
  { name: "Qwen3 4B", track: "opt-hf", model: "Qwen/Qwen3-4B-Instruct-2507", gpu: "H100", row: "qwen3-4b-tokenization-cpu16", category: "tokenization", baseline: 3_161_831.2, candidate: 3_598_009.4, unit: "text-tokens/s", gain_percent: 13.8, repeats_per_side: 3, submission_sha: "8e3a0801286b51199d1f80bfc907c11c2dd00b53", public_branch: "https://github.com/kangyishuai/halo/tree/codex/halo-opt-hf-qwen-tokenization", writeup: "https://huggingface.co/spaces/kang0110/halo-opt-qwen-tokenization" },
  { name: "Mistral Small 4", track: "opt-mistral", model: "mistralai/Mistral-Small-4-119B-2603", gpu: "H100", row: "mistral-small-4-data-processing-cpu16", category: "data-processing", baseline: 3629.9, candidate: 5632.5, unit: "rows/s", gain_percent: 55.17, repeats_per_side: 3, submission_sha: "46e5c071191b971501857e74b5a319bf37a42d83", public_branch: "https://github.com/kangyishuai/halo/tree/codex/halo-opt-mistral-preprocessing", writeup: "https://huggingface.co/spaces/kang0110/halo-opt-mistral-preprocessing" },
  { name: "Muse Glimmer 30B", track: "opt-meta", model: "meta-models/Muse-Glimmer-30B", gpu: "H100", row: "muse-glimmer-30b-data-processing-cpu16", category: "data-processing", baseline: 3607.8, candidate: 4893.3, unit: "rows/s", gain_percent: 35.63, repeats_per_side: 3, submission_sha: "5a3b7b3357e3586fda63273b4314b8ba77a03512", public_branch: "https://github.com/kangyishuai/halo/tree/codex/halo-opt-meta-glimmer-preprocessing", writeup: "https://huggingface.co/spaces/kang0110/halo-opt-meta-glimmer-preprocessing" },
  { name: "Inkling 2 Small", track: "opt-inkling", model: "thinkingmachines/Inkling-2-Small", gpu: "H100", row: "inkling2-small-tokenization-cpu16", category: "tokenization", baseline: 3_924_267.5, candidate: 4_837_783.4, unit: "text-tokens/s", gain_percent: 23.28, repeats_per_side: 3, submission_sha: "cd539cc52af97cb78e5ff9ae171ac8fe7f80ebfd", public_branch: "https://github.com/kangyishuai/halo/tree/codex/halo-opt-inkling-tokenization", writeup: "https://huggingface.co/spaces/kang0110/halo-opt-inkling-tokenization" },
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
 * @param r - result record
 * @returns shell command using the record's reference-row id
 */
export function reproduceCommand(r: HaloResult): string {
  return `python scripts/benchmarks/reference/compare.py measure ${r.row}`;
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
