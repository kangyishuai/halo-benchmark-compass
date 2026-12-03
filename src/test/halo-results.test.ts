import { describe, expect, it } from "vitest";
import { HALO_RESULTS, indexedThroughput, niceAxisMax, reproduceCommand } from "../lib/halo-results";

describe("halo results", () => {
  it("indexes candidate against a baseline of 100", () => {
    const qwen = HALO_RESULTS[0];
    expect(qwen).toBeDefined();
    expect(qwen === undefined ? 0 : indexedThroughput(qwen)).toBeCloseTo(113.8, 1);
  });
  it("axis max covers both values", () => {
    expect(niceAxisMax([3629.9, 5632.5])).toBeGreaterThanOrEqual(5632.5);
  });

  it("names the opt-mistral row Mistral Small 4", () => {
    const mistral = HALO_RESULTS.find((r) => {
      return r.track === "opt-mistral";
    });
    expect(mistral === undefined ? "missing" : mistral.name).toBe("Mistral Small 4");
  });

  it("builds the reproduce command from the reference-row id", () => {
    const mistral = HALO_RESULTS.find((r) => {
      return r.track === "opt-mistral";
    });
    expect(mistral === undefined ? "missing" : reproduceCommand(mistral)).toBe(
      "python scripts/benchmarks/reference/compare.py measure mistral-small-4-data-processing-cpu16",
    );
  });
});
