import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/site-header";
import { Showcase } from "@/routes/index";

afterEach(cleanup);

describe("Publication navigation", () => {
  it("preserves shared results bookmarks", () => {
    render(<Showcase />);
    for (const id of ["results", "findings"]) {
      expect(document.getElementById(id)?.closest("section")?.id).toBe("round1");
    }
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
