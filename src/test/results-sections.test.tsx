import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResultsSections } from "@/components/research/results-sections";
import { modelName } from "@/lib/model-names";
import { screeningData } from "@/lib/round-one-data";

afterEach(cleanup);

describe("measured results sections", () => {
  it("leads with the final full-cohort comparison and preserves the screening worked example", () => {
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
    expect(section.getByRole("heading", { name: "Worked example" })).toBeInTheDocument();
    expect(study).toHaveTextContent("Both yield a mixed error rate (MER) of 9.09%");
    expect(study).toHaveTextContent("21 of 23 models failed");
    const example = section.getByRole("figure", { name: "Model outputs on the same clip" });
    expect(example).toHaveAttribute("data-figure-id", "FIG-09");
    expect(example.querySelector("caption")).toHaveTextContent(
      "Round 1 screening results. All models received the same ElevenLabs TTS clip (es-1a-048) without a language hint.",
    );
    const rows = Array.from(example.querySelectorAll("tbody tr"));
    expect(rows).toHaveLength(23);
    for (const output of screeningData!.case_mes) {
      const row = rows.find(
        (candidate) => candidate.querySelector("th")?.textContent === modelName(output.model),
      )!;
      expect(row.querySelectorAll("td")[0]!.textContent).toBe(output.text);
    }
    const soniox = within(example).getByRole("row", { name: /Soniox stt-async-v6/ });
    expect(soniox.querySelectorAll("td")[2]).toHaveTextContent("Fail");
    expect(soniox.querySelector("mark")?.className).toContain("meaning-lost");
    expect(study).not.toHaveTextContent(/pending/i);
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

  it("orders Figure 05 from highest to lowest and labels the earlier Pattern 3 rate", () => {
    const { getByRole } = render(<ResultsSections />);
    const figure = getByRole("figure", { name: "Pass rate by switch pattern" });
    const expected = ["Pattern 2b", "Pattern 3", "Pattern 2a", "Pattern 1b", "Pattern 1a"];
    expect(Array.from(figure.querySelectorAll("dt"), (label) => label.textContent)).toEqual(
      expected,
    );
    expect(figure).toHaveTextContent("Pattern 382.3%Round 1 screening");
    expect(figure).toHaveTextContent("The final summary does not report Pattern 3");
  });

  it("preserves historical MER, isolated misses, and language rates under their original scope", () => {
    const { getByRole } = render(<ResultsSections />);
    const misses = getByRole("region", { name: "Isolated switched-word failures" });
    expect(misses).toHaveTextContent(
      "Round 1 screening results. In 86.7% of failed Spanish and Indonesian transcripts (2,555 of 2,946)",
    );
    expect(
      getByRole("figure", { name: "Full-clip error and switched-phrase recovery" }),
    ).toHaveTextContent("Round 1 screening results.");
    expect(getByRole("figure", { name: "Pass rate by language" })).toHaveTextContent(
      "Round 1 screening results.",
    );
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
    expect(round.querySelectorAll("a[download]")).toHaveLength(3);
    const final = container.querySelector<HTMLElement>("#final")!;
    expect(final.textContent).not.toContain("94%");
    expect(round.textContent).toContain("Human agreement is still pending");
  });

  it("renders real FIG-10 human rankings and FIG-11 failure shares", () => {
    const { getByRole } = render(<ResultsSections />);
    const final = within(getByRole("region", { name: "9. Final benchmark" }));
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
    expect(failures).toHaveTextContent("Praise starts at three… (OpenAI gpt-4o-transcribe)");
    expect(failures).toHaveTextContent("The transcript excerpts are from different clips");
  });

  it("reports human recordings against both synthetic voices as text, without audio", () => {
    const { container, getByRole } = render(<ResultsSections />);
    const human = getByRole("region", { name: "8. Human speech and synthetic voices" });
    expect(human).toHaveTextContent(
      "The mean pass rate was 58% on human recordings, 68% on the ElevenLabs voice and 45% on the OpenAI voice.",
    );
    expect(human).toHaveTextContent(
      "human recordings were +13 percentage points easier (95% CI +7 to +19)",
    );
    expect(human).toHaveTextContent("Kendall’s τ was 0.83");
    expect(human).toHaveTextContent("should not be used to rank languages");
    const models = human.querySelector('[data-figure-id="FIG-10b"]')!;
    expect(models.querySelectorAll(".results-chart-row")).toHaveLength(21);
    expect(models).toHaveTextContent(
      "ElevenLabs Scribe v375%95% CI [67%, 83%]Rank on the ElevenLabs voice: 1",
    );
    const examples = human.querySelector('[data-figure-id="FIG-10d"]')!;
    expect(examples).toHaveTextContent("新宿 station is a maze during rush hour.18/217/21");
    expect(examples).toHaveTextContent("Angry banget dia pas klien batalin kontraknya.19/2111/21");
    expect(container.querySelector("audio")).toBeNull();
    expect(container.querySelector("#case-study")!.textContent).not.toMatch(/coming soon/i);
    expect(container.textContent).not.toMatch(/Human \(coming soon\)|Audio coming soon/);
  });

  it("reports the submitted Mini-50 set and its agreement with the full benchmark", () => {
    const { container } = render(<ResultsSections />);
    const final = container.querySelector<HTMLElement>("#final")!;
    expect(final.textContent).not.toMatch(/under construction|pending/i);
    expect(
      within(final).getByRole("table", { name: "Table 1. Test sets" }).querySelectorAll("tbody tr"),
    ).toHaveLength(3);
    expect(final.textContent).toContain("removed 178 sentences that fewer than 3 models pass");
    expect(final.textContent).toContain(
      "Kendall τ = 0.849, mean absolute error 4.2 percentage points",
    );
    expect(final.textContent).toContain(
      "range from 92% (ElevenLabs Scribe v3) to 24% (Omnilingual CTC 300M)",
    );
    const figure = final.querySelector('[data-figure-id="FIG-14"]')!;
    const rows = figure.querySelectorAll(".results-chart-row");
    expect(rows).toHaveLength(20);
    expect(rows[0]!.querySelector(".results-row-value")).toHaveTextContent(/85\.7%.*→.*92%/);
    expect(figure.querySelector("figcaption")).toHaveTextContent("Kendall τ = 0.989");
    expect(final.textContent).toContain(
      "preserves the ranking of models, not their absolute scores",
    );
  });
});

describe("findings and limitations", () => {
  it("places each team finding once, next to the results it describes", () => {
    const { container } = render(<ResultsSections />);
    const ids = Array.from(container.querySelectorAll("[data-finding]")).map((node) => node.id);
    expect(ids.sort()).toEqual(Array.from({ length: 11 }, (_, i) => `finding-F${i + 1}`).sort());
    const round = container.querySelector("#round1")!;
    const study = container.querySelector("#case-study")!;
    for (const id of ["F1", "F2", "F5", "F6", "F7", "F8", "F11"]) {
      expect(round.querySelector(`#finding-${id}`)).not.toBeNull();
    }
    for (const id of ["F3", "F4", "F9", "F10"]) {
      expect(study.querySelector(`#finding-${id}`)).not.toBeNull();
    }
    expect(round.querySelector("#finding-F1")).toHaveTextContent("−35 points (CI −39 to −30)");
  });

  it("lists the final limitations without describing the human set as the 50 cases", () => {
    const { getByRole } = render(<ResultsSections />);
    const limitations = getByRole("region", { name: "10. Limitations" });
    expect(limitations).toHaveTextContent("compared with the OpenAI voice");
    expect(limitations).toHaveTextContent("not yet in the public repository");
    expect(limitations).not.toHaveTextContent(/final 50 cases/i);
    expect(limitations).not.toHaveTextContent(/non-native/i);
  });
});
