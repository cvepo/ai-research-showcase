import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import { targetGradingExample as example } from "./example-data";
import "./example-figures.css";

type Representation = keyof typeof example.representations;

export function TargetGradingFigure({ number = "3" }: { number?: string }) {
  const titleId = useId();
  const resultId = useId();
  const [selected, setSelected] = useState<Representation>("native");
  const representation = example.representations[selected];

  return (
    <figure className="example-figure target-grading-figure" aria-labelledby={titleId}>
      <header className="example-figure-heading">
        <div>
          <span className="example-figure-kicker">Illustrative grading · not model results</span>
          <h3 id={titleId}>Different spelling, same spoken word?</h3>
        </div>
        <span className="example-target-key">
          Spoken target <span lang="zh-CN">{example.native}</span>
        </span>
      </header>
      <div className="example-scenarios" role="group" aria-label="Choose a target representation">
        {(Object.keys(example.representations) as Representation[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            aria-controls={resultId}
            onClick={() => setSelected(key)}
          >
            {example.representations[key].label}
          </button>
        ))}
      </div>
      <div id={resultId}>
        <dl className="example-transcript-pair">
          <div>
            <dt>Hypothetical output</dt>
            <dd>
              I wanna go{" "}
              <span
                className={representation.variantAware ? "example-recovered" : "example-missed"}
                lang={representation.lang}
              >
                {representation.output}
              </span>{" "}
              now.
            </dd>
          </div>
        </dl>
        <dl className="example-metrics example-grading-metrics">
          <div>
            <dt>Strict recovery</dt>
            <dd
              className={representation.strict ? "example-recovered-text" : "example-missed-text"}
            >
              {representation.strict ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
              {representation.strict ? "Pass" : "Fail"}
            </dd>
            <span>Native-script representation required</span>
          </div>
          <div>
            <dt>Variant-aware recovery</dt>
            <dd
              className={
                representation.variantAware ? "example-recovered-text" : "example-missed-text"
              }
            >
              {representation.variantAware ? (
                <Check aria-hidden="true" />
              ) : (
                <X aria-hidden="true" />
              )}
              {representation.variantAware ? "Pass" : "Fail"}
            </dd>
            <span>Any predefined accepted representation</span>
          </div>
        </dl>
        <p className="example-explanation" role="status">
          {representation.explanation}
        </p>
      </div>
      <p className="example-variant-list">
        <span>Accepted variants in this illustration:</span>{" "}
        {example.acceptedVariants.map((variant, index) => (
          <span key={variant} lang={index === 0 ? "zh-CN" : "zh-Latn-pinyin"}>
            {index > 0 && " · "}
            {variant}
          </span>
        ))}
      </p>
      <figcaption>
        Figure {number}. Lexical recovery is not the same as exact orthographic agreement or
        translation. This variant list is illustrative; actual accepted variants must be reviewed
        and fixed before grading model outputs.
      </figcaption>
    </figure>
  );
}
