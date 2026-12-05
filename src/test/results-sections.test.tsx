import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResultsSections } from "@/components/research/results-sections";
import { modelName } from "@/lib/model-names";
import { roundOneData } from "@/lib/round-one-data";

afterEach(cleanup);

describe("measured results sections", () => {
  it("shows the full raw case, retaining the pending adjudication and exact transcripts", () => {
    const { container } = render(<ResultsSections />);
    const figure = container.querySelector('[data-figure-id="FIG-09"]')!;
    const rows = Array.from(figure.querySelectorAll("tbody tr"));
    expect(rows).toHaveLength(23);
    for (const output of roundOneData!.case_mes) {
      const row = rows.find(
        (candidate) => candidate.querySelector("th")?.textContent === modelName(output.model),
      )!;
      expect(row.querySelectorAll("td")[0]!.textContent).toBe(output.text);
    }
    const pending = rows.find((row) => row.textContent?.includes("Soniox stt-async-v6"))!;
    expect(pending.textContent).toContain("Pending (counted as fail)");
    expect(pending.querySelector("mark")?.className).toContain("pending");
    expect(container.querySelector("#case-study")?.textContent).toContain("21 of 23 models failed");
    expect(
      within(container.querySelector<HTMLElement>("#case-study")!).getByText(
        "The phonetic substitution changes the target’s meaning. The translation preserves the meaning but not the spoken word.",
      ).tagName,
    ).toBe("FIGCAPTION");
  });

  it("distinguishes the measured screening figures from unfinished final human results", () => {
    const { container } = render(<ResultsSections />);
    const round = container.querySelector("#round1")!;
    expect(round.textContent).toContain("86.7%");
    expect(round.textContent).toContain("26,250");
    expect(round.querySelector('[data-figure-id="FIG-13"]')).not.toBeNull();
    expect(round.querySelector("a[download]")).not.toBeNull();
    const final = container.querySelector<HTMLElement>("#final")!;
    expect(within(final).getByText(/^Under construction/)).toBeInTheDocument();
    expect(final.querySelector(".results-measured-figure")).toBeNull();
    expect(final.textContent).not.toContain("94%");
    expect(round.textContent).toContain("Human agreement is still pending");
  });
});
