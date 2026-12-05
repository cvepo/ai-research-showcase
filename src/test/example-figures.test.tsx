import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PairedContextFigure } from "@/components/research/paired-context-figure";
import { TargetRecoveryFigure } from "@/components/research/target-recovery-figure";
import { TargetGradingFigure } from "@/components/research/target-grading-figure";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Paired context illustration", () => {
  it("only plays on request, pauses, resumes, and resets on replay", () => {
    vi.useFakeTimers();
    const { container } = render(<PairedContextFigure />);
    const visibleTokens = () => container.querySelectorAll(".example-token.is-visible").length;
    act(() => vi.advanceTimersByTime(2000));
    expect(visibleTokens()).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: "Play comparison" }));
    act(() => vi.advanceTimersByTime(1600));
    expect(visibleTokens()).toBeGreaterThan(0);
    expect(visibleTokens()).toBeLessThan(11);
    fireEvent.click(screen.getByRole("button", { name: "Pause animation" }));
    const pausedCount = visibleTokens();
    act(() => vi.advanceTimersByTime(2000));
    expect(visibleTokens()).toBe(pausedCount);

    fireEvent.click(screen.getByRole("button", { name: "Resume animation" }));
    act(() => vi.advanceTimersByTime(5000));
    expect(visibleTokens()).toBe(11);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Monolingual target recovered; mixed-language target missed",
    );

    fireEvent.click(screen.getByRole("button", { name: "Replay comparison" }));
    expect(visibleTokens()).toBe(0);
  });

  it("lets readers skip the animation to inspect the outcome", () => {
    const { container } = render(<PairedContextFigure number="4a" />);
    const skip = screen.getByRole("button", { name: "Show outcome" });
    skip.focus();
    fireEvent.click(skip);
    expect(screen.getByRole("button", { name: "Replay comparison" })).toHaveFocus();
    expect(container.querySelectorAll(".example-token.is-visible")).toHaveLength(11);
    expect(screen.getByText(/Figure 4a\./)).toBeInTheDocument();
    expect(screen.getByText("Text only · no recorded audio")).toBeInTheDocument();
    const staticTranscript = container.querySelector(".example-context .sr-only");
    expect(staticTranscript?.querySelector("[lang='zh-CN']")).toHaveTextContent("我现在想去洗澡。");
    expect(staticTranscript).toHaveTextContent("我现在想去洗澡。 Target recovered.");
  });

  it("shows the full result without timed motion when reduced motion is requested", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
    const { container } = render(<PairedContextFigure />);
    fireEvent.click(screen.getByRole("button", { name: "Show comparison" }));
    expect(container.querySelectorAll(".example-token.is-visible")).toHaveLength(11);
    expect(screen.queryByRole("button", { name: "Pause animation" })).not.toBeInTheDocument();
  });
});

describe("WER and target recovery illustration", () => {
  it("keeps WER fixed when the same substitution count moves from target to context", () => {
    render(<TargetRecoveryFigure />);
    const overall = screen.getByText("Overall WER").parentElement!;
    const context = screen.getByText("Context-only WER").parentElement!;
    const target = screen.getByText("Target recovered?").parentElement!;
    expect(within(overall).getByText("16.7%")).toBeInTheDocument();
    expect(within(context).getByText("0%")).toBeInTheDocument();
    expect(within(target).getByText("No")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Error in context" }));
    expect(screen.getByRole("button", { name: "Error in context" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(overall).getByText("16.7%")).toBeInTheDocument();
    expect(within(context).getByText("20%")).toBeInTheDocument();
    expect(within(target).getByText("Yes")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Overall WER is identical");

    fireEvent.click(screen.getByRole("button", { name: "Error on target" }));
    expect(within(target).getByText("No")).toBeInTheDocument();
  });
});

describe("Target grading illustration", () => {
  it("accepts a listed transliteration without accepting translation or claiming strict recovery", () => {
    render(<TargetGradingFigure />);
    const strict = screen.getByText("Strict recovery").parentElement!;
    const variant = screen.getByText("Variant-aware recovery").parentElement!;
    expect(within(strict).getByText("Pass")).toBeInTheDocument();
    expect(within(variant).getByText("Pass")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Accepted transliteration" }));
    expect(within(strict).getByText("Fail")).toBeInTheDocument();
    expect(within(variant).getByText("Pass")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Translation" }));
    expect(within(strict).getByText("Fail")).toBeInTheDocument();
    expect(within(variant).getByText("Fail")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Neither recovery rule passes");
  });

  it("keeps instance labels unique when two copies are embedded", () => {
    const { container } = render(
      <>
        <TargetGradingFigure />
        <TargetGradingFigure />
      </>,
    );
    const labels = [...container.querySelectorAll("figure")].map((figure) =>
      figure.getAttribute("aria-labelledby"),
    );
    expect(new Set(labels).size).toBe(2);
  });
});
