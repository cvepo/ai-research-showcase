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
  it("gives every header link a destination in the published page", () => {
    render(
      <>
        <SiteHeader />
        <Showcase />
      </>,
    );
    const navigation = screen.getByRole("navigation", { name: "On this page" });
    for (const link of within(navigation).getAllByRole("link")) {
      const target = new URL(link.getAttribute("href")!, "https://example.com").hash.slice(1);
      expect(document.getElementById(target), `${link.textContent} destination`).not.toBeNull();
    }
  });
});
