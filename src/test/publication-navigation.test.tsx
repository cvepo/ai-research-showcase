import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/site-header";
import { Showcase } from "@/routes/index";

afterEach(cleanup);

describe("Publication navigation", () => {
  it("lists the three highest full-coverage Round 1 pass rates in the abstract", () => {
    render(<Showcase />);
    const abstract = screen.getByRole("heading", { name: "Abstract" }).parentElement!;
    expect(abstract).toHaveTextContent("adjudicated pass rates");
    expect(within(abstract).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "elevenlabs-scribe-v3: 85.68%",
      "mai-transcribe-2: 85.28%",
      "gpt-4o-transcribe: 84.88%",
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
