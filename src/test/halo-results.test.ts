import { describe, expect, it } from "vitest";
import { HALO_RESULTS, indexedThroughput, niceAxisMax } from "../lib/halo-results";

describe("halo results", () => {
  it("indexes candidate against a baseline of 100", () => {
    const qwen = HALO_RESULTS[0];
    expect(qwen).toBeDefined();
    expect(qwen === undefined ? 0 : indexedThroughput(qwen)).toBeCloseTo(113.8, 1);
  });
  it("axis max covers both values", () => {
    expect(niceAxisMax([3629.9, 5632.5])).toBeGreaterThanOrEqual(5632.5);
  });
});
