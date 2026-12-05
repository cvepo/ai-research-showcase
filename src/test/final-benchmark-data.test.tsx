import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import suppliedExport from "@/data/final-benchmark.json";
import { GraderSection } from "@/components/research/grader-section";
import { finalBenchmarkData, finalBenchmarkSchema } from "@/lib/final-benchmark-data";

afterEach(cleanup);

describe("final benchmark export", () => {
  it("validates the supplied export", () => {
    expect(finalBenchmarkData).not.toBeNull();
    expect(finalBenchmarkData!.mini50.models).toHaveLength(20);
    expect(finalBenchmarkData!.grader.human_agreement_n).toBeNull();
  });

  it("rejects failure labels that do not account for every failed sentence", () => {
    const broken = structuredClone(suppliedExport);
    broken.mini50.failure_modes.phonetic += 1;
    expect(finalBenchmarkSchema.safeParse(broken).success).toBe(false);
  });

  it("shows the grading layers and the adjudicator agreement in the Grading section", () => {
    const { container } = render(<GraderSection />);
    const section = container.querySelector<HTMLElement>("#grader")!;
    const figure = section.querySelector('[data-figure-id="FIG-12"]')!;
    const rates = Array.from(figure.querySelectorAll("tbody td:last-child")).map(
      (cell) => cell.textContent,
    );
    expect(rates).toEqual(["53.8%", "63.7%", "63.9%"]);
    expect(figure.querySelector("figcaption")).toHaveTextContent(
      "The adjudicator changed 184 of 28,661 lenient failures to passes",
    );
    expect(section.textContent).toContain("94.0% of verdicts (Cohen’s κ = 0.78)");
    expect(section.textContent).not.toMatch(/under construction|pending|not yet measured/i);
    expect(section.querySelector(".placeholder-chip")).toBeNull();
  });
});
