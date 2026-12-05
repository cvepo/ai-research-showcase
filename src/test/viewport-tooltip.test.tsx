import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ViewportTooltip } from "@/components/benchmark/viewport-tooltip";

afterEach(cleanup);

describe("Scrollable chart tooltip", () => {
  it("escapes the clipping container, fits the viewport and dismisses with Escape", () => {
    const viewport = createRef<HTMLDivElement>();
    render(
      <div ref={viewport} style={{ overflow: "hidden" }}>
        <ViewportTooltip viewport={viewport} coordinate={{ x: 10000, y: 10000 }}>
          Example STT · 88%
        </ViewportTooltip>
      </div>,
    );
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.parentElement).toBe(document.body);
    expect(
      Number.parseFloat(tooltip.style.left) + Number.parseFloat(tooltip.style.width),
    ).toBeLessThanOrEqual(window.innerWidth);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
