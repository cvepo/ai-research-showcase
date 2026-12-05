import { describe, expect, it } from "vitest";
import leaderboard from "@/data/leaderboard-combined.json";
import screening from "@/data/round-one-screening.json";
import { modelDisplayNames } from "@/lib/model-names";

describe("model display names", () => {
  it("names every model in the supplied exports", () => {
    const modelIds = new Set([
      ...leaderboard.map(({ id }) => id),
      ...screening.case_mes.map(({ model }) => model),
    ]);
    for (const id of modelIds) {
      expect(modelDisplayNames[id], id).toBeDefined();
    }
    expect(Object.keys(modelDisplayNames)).toHaveLength(modelIds.size);
  });
});
