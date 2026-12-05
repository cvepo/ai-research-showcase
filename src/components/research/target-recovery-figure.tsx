import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import { wordErrorExample as example } from "./example-data";
import "./example-figures.css";

type Scenario = keyof typeof example.scenarios;

/** A six-token teaching example, not an implementation of the production scorer. */
export function TargetRecoveryFigure({ number = "2" }: { number?: string }) {
  const titleId = useId();
  const resultId = useId();
  const [selected, setSelected] = useState<Scenario>("target");
  const scenario = example.scenarios[selected];
  const contextWords = example.reference.length - 1;
  const wer = (100 / example.reference.length).toFixed(1);

  return (
    <figure className="example-figure target-recovery-figure" aria-labelledby={titleId}>
      <header className="example-figure-heading">
        <div>
          <span className="example-figure-kicker">Illustrative example · not model results</span>
          <h3 id={titleId}>One error. What did it change?</h3>
        </div>
        <span className="example-target-key">
          Target <span lang="zh-CN">饺子</span> <span>“{example.meaning}”</span>
        </span>
      </header>

      <div className="example-scenarios" role="group" aria-label="Choose where the error occurs">
        {(Object.keys(example.scenarios) as Scenario[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            aria-controls={resultId}
            onClick={() => setSelected(key)}
          >
            {example.scenarios[key].label}
          </button>
        ))}
      </div>

      <div id={resultId}>
        <dl className="example-transcript-pair">
          <div>
            <dt>Spoken reference</dt>
            <dd>
              {example.reference.map((token, index) => (
                <span key={index}>
                  {index > 0 && " "}
                  <span
                    className={index === example.targetIndex ? "example-target" : undefined}
                    lang={index === example.targetIndex ? "zh-CN" : undefined}
                  >
                    {token}
                  </span>
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt>Hypothetical output</dt>
            <dd>
              {scenario.prediction.map((token, index) => (
                <span key={index}>
                  {index > 0 && " "}
                  <span
                    className={
                      index === scenario.errorIndex
                        ? "example-missed"
                        : index === example.targetIndex
                          ? "example-recovered"
                          : undefined
                    }
                    lang={index === example.targetIndex && scenario.recovered ? "zh-CN" : undefined}
                  >
                    {token}
                  </span>
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="example-word-strip" aria-label="Six reference tokens, one substitution">
          {example.reference.map((token, index) => (
            <span key={index} className={index === scenario.errorIndex ? "is-error" : ""}>
              <span>{index === scenario.errorIndex ? "Substitution" : "Correct"}</span>
              <span lang={index === example.targetIndex ? "zh-CN" : undefined}>{token}</span>
            </span>
          ))}
        </div>

        <dl className="example-metrics">
          <div>
            <dt>Overall WER</dt>
            <dd>{wer}%</dd>
            <span>1 substitution / 6 tokens</span>
          </div>
          <div>
            <dt>Context-only WER</dt>
            <dd>{scenario.recovered ? "20" : "0"}%</dd>
            <span>
              {scenario.recovered ? "1 error" : "0 errors"} / {contextWords} English words
            </span>
          </div>
          <div>
            <dt>Target recovered?</dt>
            <dd className={scenario.recovered ? "example-recovered-text" : "example-missed-text"}>
              {scenario.recovered ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
              {scenario.recovered ? "Yes" : "No"}
            </dd>
            <span>
              {scenario.recovered ? "Spoken target preserved" : "Translation is not recovery"}
            </span>
          </div>
        </dl>
        <p className="example-explanation" role="status">
          {scenario.explanation}
        </p>
      </div>

      <figcaption>
        Figure {number}. Move the error without changing overall WER. This simplified example counts
        饺子 as one token and has no insertions or deletions; it is not a benchmark score. Target
        recovery is binary for one example; TRR is the proportion recovered across examples.
      </figcaption>
    </figure>
  );
}
