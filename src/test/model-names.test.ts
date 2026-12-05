import { describe, expect, it } from "vitest";
import exportData from "@/data/round1-figure-data.json";
import pipelineSummary from "@/data/pipeline-summary.json";
import { modelDisplayNames } from "@/lib/model-names";

describe("model display names", () => {
  it("names every model in the supplied exports", () => {
    const ids = new Set(JSON.stringify([exportData, pipelineSummary]).match(/"model":"[^"]+"/g));
    const models = [...ids].map((entry) => entry.slice(9, -1));
    for (const id of [...models, ...pipelineSummary.closedModels, ...pipelineSummary.openModels]) {
      expect(modelDisplayNames[id], id).toBeDefined();
    }
    expect(Object.keys(modelDisplayNames)).toHaveLength(exportData.overview.models);
  });
});
