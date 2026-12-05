import { useEffect, useId, useReducer, useRef, useState } from "react";
import { Check, Pause, Play, RotateCcw, X } from "lucide-react";
import { pairedContextExample as example } from "./example-data";
import "./example-figures.css";

type Playback = { elapsed: number; playing: boolean };
type Action = { type: "toggle" | "reveal" | "tick" };

function playbackReducer(state: Playback, action: Action): Playback {
  if (action.type === "reveal") return { elapsed: example.durationMs, playing: false };
  if (action.type === "toggle") {
    return {
      elapsed: state.elapsed >= example.durationMs ? 0 : state.elapsed,
      playing: !state.playing,
    };
  }
  const elapsed = Math.min(example.durationMs, state.elapsed + 80);
  return { elapsed, playing: elapsed < example.durationMs };
}

/** Explanatory fixture, intentionally independent of the benchmark export. No audio is played. */
export function PairedContextFigure({ number = "1" }: { number?: string }) {
  const titleId = useId();
  const playbackButton = useRef<HTMLButtonElement>(null);
  const [playback, dispatch] = useReducer(playbackReducer, { elapsed: 0, playing: false });
  const [reducedMotion, setReducedMotion] = useState(false);
  const finished = playback.elapsed >= example.durationMs;
  const progress = playback.elapsed / example.durationMs;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playback.playing) return;
    if (reducedMotion) {
      dispatch({ type: "reveal" });
      return;
    }
    const interval = window.setInterval(() => dispatch({ type: "tick" }), 80);
    return () => window.clearInterval(interval);
  }, [playback.playing, reducedMotion]);

  return (
    <figure className="example-figure paired-context-figure" aria-labelledby={titleId}>
      <header className="example-figure-heading">
        <div>
          <span className="example-figure-kicker">Illustrative example · not model results</span>
          <h3 id={titleId}>Same word, two contexts</h3>
        </div>
        <span className="example-target-key">
          Target <span lang="zh-CN">{example.target}</span> <span>“{example.meaning}”</span>
        </span>
      </header>

      <div className="example-context-grid">
        {example.contexts.map((context) => {
          const visibleTokens = finished
            ? context.prediction.length
            : Math.floor(progress * (context.prediction.length + 1));
          const targetVisible = visibleTokens > context.targetIndex;
          const outcome = context.recovered ? "recovered" : "missed";
          return (
            <section className="example-context" key={context.id} aria-label={context.label}>
              <div className="example-context-heading">
                <h4>{context.label}</h4>
                <span>{context.language}</span>
              </div>
              <span className="example-small-label">Spoken reference</span>
              <p className="example-sentence" lang={context.lang}>
                {context.reference.map((token, index) => (
                  <span key={index}>
                    {index > 0 && context.separator}
                    <span
                      className={index === context.targetIndex ? "example-target" : undefined}
                      lang={index === context.targetIndex ? "zh-CN" : undefined}
                    >
                      {token}
                    </span>
                  </span>
                ))}
              </p>
              <p className="example-translation">{context.translation}</p>

              <div className="example-output">
                <span className="example-small-label">Hypothetical transcription</span>
                <p
                  className="example-sentence example-typed"
                  lang={context.lang}
                  aria-hidden="true"
                >
                  {context.prediction.map((token, index) => (
                    <span
                      key={index}
                      className={
                        index < visibleTokens ? "example-token is-visible" : "example-token"
                      }
                    >
                      {index > 0 && context.separator}
                      <span
                        className={index === context.targetIndex ? `example-${outcome}` : undefined}
                        lang={
                          index === context.targetIndex && context.recovered ? "zh-CN" : undefined
                        }
                      >
                        {token}
                      </span>
                    </span>
                  ))}
                  {visibleTokens === 0 && (
                    <span className="example-awaiting">Waiting to reveal…</span>
                  )}
                </p>
                <p className="sr-only example-static-output">
                  <span lang={context.lang}>{context.prediction.join(context.separator)}</span>{" "}
                  <span lang="en">Target {outcome}.</span>
                </p>
                <p
                  className={`example-outcome ${targetVisible ? `example-${outcome}-text` : ""}`}
                  aria-hidden="true"
                >
                  {targetVisible ? (
                    <>
                      {context.recovered ? <Check /> : <X />}
                      Target {outcome}
                    </>
                  ) : (
                    "Compare the target as the text appears."
                  )}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="example-playback">
        <button
          type="button"
          ref={playbackButton}
          className="example-control"
          onClick={() => dispatch({ type: reducedMotion ? "reveal" : "toggle" })}
        >
          {playback.playing ? <Pause /> : finished ? <RotateCcw /> : <Play />}
          {reducedMotion
            ? "Show comparison"
            : playback.playing
              ? "Pause animation"
              : finished
                ? "Replay comparison"
                : playback.elapsed > 0
                  ? "Resume animation"
                  : "Play comparison"}
        </button>
        <div className="example-playback-track" aria-hidden="true">
          <span style={{ width: `${progress * 100}%` }} />
        </div>
        {!finished && (
          <button
            type="button"
            className="example-skip"
            onClick={() => {
              dispatch({ type: "reveal" });
              // The skip control disappears; keep keyboard focus in this figure.
              playbackButton.current?.focus();
            }}
          >
            Show outcome
          </button>
        )}
        <span className="example-small-label">Text only · no recorded audio</span>
      </div>
      <p className="sr-only" role="status">
        {finished
          ? "Comparison complete. Monolingual target recovered; mixed-language target missed."
          : ""}
      </p>
      <figcaption>
        Figure {number}. The same lexical target can be recovered in one context and missed in
        another. Here, “shower” conveys the meaning but does not preserve the spoken Mandarin
        target. Text and outcomes are constructed, not observed predictions.
      </figcaption>
    </figure>
  );
}
