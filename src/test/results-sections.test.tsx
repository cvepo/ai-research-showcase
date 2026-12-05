import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResultsSections } from "@/components/research/results-sections";

afterEach(cleanup);

describe("measured results sections", () => {
  it("leads with the full-cohort comparison and shows attributed transcript excerpts", () => {
    const { container, getByRole } = render(<ResultsSections />);
    const study = getByRole("region", { name: "7. Cross-model comparison" });
    const section = within(study);
    expect(study.querySelector("p")).toHaveTextContent(
      "The primary goal of CodeSwitch Bench is to compare speech-to-text models on identical code-switched audio.",
    );
    expect(study).toHaveTextContent(
      "Of the 22 systems evaluated, 20 had full coverage. Their adjudicated pass rates ranged from 23.4% to 85.7%",
    );
    const leaderboard = section.getByRole("link", { name: "model leaderboard (Figure 3)" });
    expect(leaderboard).toHaveAttribute("href", "#FIG-03-title");
    expect(container.querySelector("#FIG-03-title")).toHaveTextContent("Model leaderboard");
    const examples = section.getByRole("figure", { name: "Examples of phonetic substitutions" });
    expect(examples).toHaveTextContent("Praise starts at three… (OpenAI gpt-4o-transcribe)");
    expect(examples).toHaveTextContent("Outputs are from different clips");
  });

  it("preserves global rankings and lists the final scores by open and closed model", () => {
    const { getByRole } = render(<ResultsSections />);
    const figure = within(getByRole("figure", { name: "Model leaderboard" }));
    const closed = within(figure.getByRole("rowgroup", { name: "Closed models" }));
    const open = within(figure.getByRole("rowgroup", { name: "Open models" }));
    expect(closed.getAllByRole("row")).toHaveLength(15);
    expect(open.getAllByRole("row")).toHaveLength(9);
    expect(closed.getByRole("row", { name: /ElevenLabs Scribe v3/ })).toHaveTextContent(
      /85\.7%.*65\.3%.*75%.*92%.*0\.22/,
    );
    expect(open.getAllByRole("row")[1]).toHaveTextContent("7.Whisper large-v3");
    expect(closed.getByRole("row", { name: /Wispr Flow/ })).toHaveTextContent(/72%.*†/);
    expect(figure.queryByText(/Groq API/)).not.toBeInTheDocument();
  });

  it("orders Figure 05 from highest to lowest among the reported pattern rates", () => {
    const { getByRole } = render(<ResultsSections />);
    const figure = getByRole("figure", { name: "Pass rate by switch pattern" });
    const expected = ["Pattern 2b", "Pattern 2a", "Pattern 1b", "Pattern 1a"];
    expect(Array.from(figure.querySelectorAll("dt"), (label) => label.textContent)).toEqual(
      expected,
    );
    expect(figure).toHaveTextContent("does not give the overall rate for Pattern 3");
  });

  it("reports the updated cohort, keeping agreement separate from the final leaderboard", () => {
    const { container } = render(<ResultsSections />);
    const round = container.querySelector<HTMLElement>("#round1")!;
    expect(round).toHaveTextContent("78,953 graded transcripts");
    expect(round).toHaveTextContent("68%");
    expect(within(round).getByRole("link", { name: "Figure 11" })).toHaveAttribute(
      "href",
      "#FIG-11-title",
    );
    expect(round.querySelector('[data-figure-id="FIG-13"]')).not.toBeNull();
    expect(round.querySelectorAll("a[download]")).toHaveLength(2);
    const final = container.querySelector<HTMLElement>("#final")!;
    expect(final.textContent).not.toContain("94%");
    expect(round.textContent).toContain("Human agreement is still pending");
  });

  it("renders real FIG-10 human rankings and FIG-11 failure shares", () => {
    const { getByRole } = render(<ResultsSections />);
    const final = within(getByRole("region", { name: "8. Final benchmark" }));
    const leaderboard = final.getByRole("figure", {
      name: "Final leaderboard: human and synthetic speech",
    });
    expect(leaderboard).toHaveAttribute("data-figure-id", "FIG-10");
    expect(within(leaderboard).getAllByRole("row")[1]).toHaveTextContent(
      /OpenAI gpt-4o-transcribe.*78%.*84\.9%.*59\.8%/,
    );
    expect(leaderboard).toHaveTextContent("are not paired with the human scores");
    const failures = final.getByRole("figure", { name: "How models fail" });
    expect(failures).toHaveAttribute("data-figure-id", "FIG-11");
    expect(failures).toHaveTextContent(/78%.*7%.*6%.*7,998 failed keys/);
  });
});
