import { cleanup, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ResultsSections } from "@/components/research/results-sections";
import { modelName } from "@/lib/model-names";
import { roundOneData } from "@/lib/round-one-data";

afterEach(cleanup);

describe("measured results sections", () => {
  it("leads with the cross-model benchmark and uses one clip to illustrate its aggregate scores", () => {
    const { container, getByRole } = render(<ResultsSections />);
    const study = getByRole("region", { name: "7. Cross-model comparison" });
    const section = within(study);
    expect(study.querySelector("p")).toHaveTextContent(
      "The primary goal of CodeSwitch Bench is to compare speech-to-text models on identical code-switched audio.",
    );
    expect(study).toHaveTextContent(
      "Round 1 evaluated 23 models. For the 21 models evaluated on all 1,250 scripts, adjudicated pass rates ranged from 23.36% to 85.68%",
    );
    const leaderboard = section.getByRole("link", { name: "model leaderboard (Figure 3)" });
    expect(leaderboard).toHaveAttribute("href", "#FIG-03-title");
    expect(container.querySelector("#FIG-03-title")).toHaveTextContent("Model leaderboard");
    expect(section.getByRole("heading", { name: "Worked example" })).toBeInTheDocument();
    expect(study).toHaveTextContent(
      "ElevenLabs Scribe v3 had a higher adjudicated pass rate than AssemblyAI Universal 3.7 on the same set of scripts (85.68% vs. 74.32%). On this clip, however, Scribe translated the target as “month”, while AssemblyAI recovered mes.",
    );
    expect(study).toHaveTextContent("Both yield a mixed error rate (MER) of 9.09%");
    expect(
      section.getByRole("heading", { name: "Model outputs on the same clip" }),
    ).toBeInTheDocument();
    expect(section.getByRole("table").querySelector("caption")).toHaveTextContent(
      "All models received the same ElevenLabs TTS clip (es-1a-048) without a language hint.",
    );
  });

  it("shows the full raw case, counting Soniox’s “mess” as a plain failure", () => {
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
    const soniox = rows.find((row) => row.textContent?.includes("Soniox stt-async-v6"))!;
    expect(soniox.querySelectorAll("td")[2]).toHaveTextContent("Fail");
    expect(soniox.querySelector("mark")?.className).toContain("meaning-lost");
    expect(container.querySelector("#case-study")!.textContent).not.toMatch(/pending/i);
    expect(container.querySelector("#case-study")?.textContent).toContain("21 of 23 models failed");
    expect(
      within(container.querySelector<HTMLElement>("#case-study")!).getByText(
        "The phonetic substitution changes the target’s meaning. The translation preserves the meaning but not the spoken word.",
      ).tagName,
    ).toBe("FIGCAPTION");
  });

  it("orders Figure 05 from highest to lowest pass rate in the chart and table", () => {
    const { getByRole } = render(<ResultsSections />);
    const figure = getByRole("figure", { name: "Pass rate by switching pattern" });
    const expected = ["Pattern 2b", "Pattern 3", "Pattern 2a", "Pattern 1b", "Pattern 1a"];

    expect(
      Array.from(figure.querySelectorAll(".results-row-label"), (label) => label.textContent),
    ).toEqual(expected);
    expect(Array.from(figure.querySelectorAll("tbody th"), (label) => label.textContent)).toEqual(
      expected,
    );
  });

  it("keeps the Round 1 screening figures in the Round 1 section", () => {
    const { container } = render(<ResultsSections />);
    const round = container.querySelector("#round1")!;
    expect(round.textContent).toContain("86.7%");
    expect(round.querySelector('[data-figure-id="FIG-04b"] figcaption')).toHaveTextContent(
      "In 86.7% of failed Spanish and Indonesian transcripts (2,555 of 2,946), the error was confined to the switched word.",
    );
    expect(round.textContent).toContain("26,250");
    expect(round.querySelector('[data-figure-id="FIG-13"]')).not.toBeNull();
    expect(round.querySelector("a[download]")).not.toBeNull();
    expect(round.textContent).toContain("Human agreement is still pending");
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
    expect(within(final).getByRole("table").querySelectorAll("tbody tr")).toHaveLength(3);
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
