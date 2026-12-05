import { describe, expect, it } from "vitest";
import leaderboard from "@/data/leaderboard-combined.json";
import { modelDisplayNames } from "@/lib/model-names";

describe("model display names", () => {
  it("names every model in the supplied exports", () => {
    for (const { id } of leaderboard) {
      expect(modelDisplayNames[id], id).toBeDefined();
    }
    expect(Object.keys(modelDisplayNames)).toHaveLength(leaderboard.length);
  });
});
