import { describe, expect, it } from "vitest";
import { HALO_RESULTS, indexedThroughput, niceAxisMax, reproduceCommand } from "../lib/halo-results";

import type { HaloResult } from "../lib/halo-results";

const sample: HaloResult = {
  name: "Benchmark fixture",
  track: "opt-mistral",
  model: "example/benchmark-fixture",
  gpu: "H100",
  row: "benchmark-fixture-cpu16",
  category: "data-processing",
  baseline: 200,
  candidate: 350,
  unit: "rows/s",
  gain_percent: 75,
  repeats_per_side: 3,
  submission_sha: "0123456789012345678901234567890123456789",
  public_branch: "https://example.test/code",
  writeup: "https://example.test/writeup",
};

describe("halo results", () => {
  it("indexes candidate against a baseline of 100", () => {
    expect(indexedThroughput(sample)).toBe(175);
  });

  it("axis max covers both values", () => {
    expect(niceAxisMax([3629.9, 5632.5])).toBeGreaterThanOrEqual(5632.5);
  });

  it("names the opt-mistral row Mistral Small 4", () => {
    const mistral = HALO_RESULTS.find((r) => {
      return r.track === "opt-mistral";
    });
    expect(mistral?.name).toBe("Mistral Small 4");
  });

  it("builds a fallback command from the reference-row id", () => {
    expect(reproduceCommand(sample)).toBe(
      "python scripts/benchmarks/reference/compare.py measure benchmark-fixture-cpu16",
    );
  });

  it("preserves a supplied command including its environment flags", () => {
    const command =
      "HALO_ARROW_TEXT_BAKE=1 python scripts/benchmarks/reference/compare.py measure benchmark-fixture-cpu16";
    expect(reproduceCommand({ ...sample, command })).toBe(command);
  });
});

describe("Time saved per launch", () => {
  for (const row of HALO_RESULTS) {
    it("binds only the measured worker medians for " + row.track, () => {
      const values = row.context_lines?.find(
        (line) => line.label === "Measured median wall time",
      )?.value;
      if (values === undefined) {
        expect(row.worker_seconds_saved).toBeUndefined();
        return;
      }
      const [before, after] = values.replace(/ s$/u, "").split(" → ").map(Number);
      expect(Number.isFinite(before) && Number.isFinite(after)).toBe(true);
      expect(row.worker_seconds_saved).toBeCloseTo(before - after, 6);
    });
  }
});
