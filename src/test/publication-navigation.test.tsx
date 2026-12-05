import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/site-header";
import { Showcase } from "@/routes/index";

afterEach(cleanup);

describe("Publication content", () => {
  it("shows a sourced benchmark example for each switch pattern", () => {
    render(<Showcase />);
    const section = within(screen.getByRole("region", { name: "2. Switch patterns" }));
    for (const id of ["es-1a-048", "id-1b-010", "es-2a-035", "es-2b-011", "zh-3-036"]) {
      const sourceLink = section.getByRole("link", { name: id });
      expect(sourceLink).toHaveAttribute(
        "href",
        expect.stringMatching(new RegExp(`/tasks/${id.slice(0, 2)}\\.jsonl#L\\d+$`)),
      );
    }
    expect(section.queryByText(/illustrative|dataset examples pending/i)).toBeNull();
  });

  it("shows 25 references in Figure 1 and preserves the switched clause verbatim", () => {
    render(<Showcase />);
    const coverage = within(
      screen.getByRole("table", { name: "Coverage across patterns and languages" }),
    );
    expect(coverage.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Language",
      "1a",
      "1b",
      "2a",
      "2b",
      "3",
    ]);
    expect(coverage.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual([
      "Indonesian",
      "Mandarin",
      "Japanese",
      "Spanish",
      "Korean",
    ]);
    const references = coverage
      .getAllByRole("cell")
      .map((cell) => cell.querySelector("[data-task-id]"));
    expect(references).toHaveLength(25);
    expect(
      new Set(references.map((reference) => reference?.getAttribute("data-task-id"))).size,
    ).toBe(25);
    expect(references[14]?.textContent).toBe("Let's take a break, みんな疲れてるから。");
    const switched = references[14]?.querySelector(".target-word");
    expect(switched?.textContent).toBe("みんな疲れてるから");
    expect(switched?.closest("[lang]")).toHaveAttribute("lang", "ja");
  });

  it("keeps recording assignments without classifying speakers by native status", () => {
    render(<Showcase />);
    const assignments = screen.getByRole("table", {
      name: "Human recording assignments by language and speaker",
    });
    expect(
      within(assignments)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["Language", "Speaker"]);
    expect(within(assignments).getAllByRole("rowheader")).toHaveLength(5);
    expect(screen.queryByText(/recordings by non-native speakers/i)).not.toBeInTheDocument();
    const limitations = screen.getByRole("region", { name: "9. Limitations" });
    expect(within(limitations).queryByText(/speaker coverage/i)).not.toBeInTheDocument();
  });
});

describe("Publication navigation", () => {
  it("lists the three highest full-coverage Round 1 pass rates in the abstract", () => {
    render(<Showcase />);
    const abstract = screen.getByRole("heading", { name: "Abstract" }).parentElement!;
    expect(abstract).toHaveTextContent("adjudicated pass rates");
    expect(
      within(abstract)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "ElevenLabs Scribe v3: 85.68%",
      "Azure MAI-Transcribe-2: 85.28%",
      "OpenAI gpt-4o-transcribe: 84.88%",
    ]);
    expect(abstract).not.toHaveTextContent("86.7%");
  });

  it("preserves shared results bookmarks", () => {
    render(<Showcase />);
    for (const id of ["results", "findings"]) {
      expect(document.getElementById(id)?.closest("section")?.id).toBe("round1");
    }
  });
  it("identifies both GitHub repositories in the footer", () => {
    render(<Showcase />);
    const footer = screen.getByRole("link", { name: /Back to top/ }).closest("footer")!;
    const site = within(footer).getByRole("link", { name: "Project site repository" });
    const benchmark = within(footer).getByRole("link", { name: "Benchmark repository" });

    expect(site).toHaveAttribute("href", "https://github.com/cvepo/ai-research-showcase");
    expect(site.closest("li")).toHaveTextContent("Source code for this project site.");
    expect(benchmark).toHaveAttribute("href", "https://github.com/JoshD94/codeswitch-bench");
    expect(benchmark.closest("li")).toHaveTextContent(
      "Complete benchmark code, test files, evaluations, and internal tools.",
    );
  });

  it("keeps only the project-name link in the header", () => {
    render(
      <>
        <SiteHeader />
        <Showcase />
      </>,
    );
    const projectLink = screen.getByRole("link", { name: "CodeSwitch Bench" });
    const header = projectLink.closest("header")!;
    const links = within(header).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent("CodeSwitch Bench");
    expect(links[0]).toHaveAttribute("href", "/#top");
    expect(within(header).queryByRole("navigation")).toBeNull();
    const backToTop = screen.getByRole("link", { name: /Back to top/ });
    for (const link of [projectLink, backToTop]) {
      const target = new URL(link.getAttribute("href")!, window.location.href).hash.slice(1);
      expect(document.getElementById(target)).toBe(header);
    }
  });
});
