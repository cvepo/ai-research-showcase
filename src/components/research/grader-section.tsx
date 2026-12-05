import { Check, X } from "lucide-react";
import { grader } from "@/content/pipeline-grader";
import { PlaceholderChip, UnderConstruction } from "@/components/research/research-primitives";
import "./pipeline-grader.css";

function GradeResult({ pass }: { pass: boolean }) {
  const Icon = pass ? Check : X;
  return (
    <span className={`grade-result ${pass ? "grade-pass" : "grade-fail"}`}>
      <Icon aria-hidden="true" />
      {pass ? "Pass" : "Fail"}
    </span>
  );
}

export function GraderSection() {
  return (
    <section
      id="grader"
      className="showcase-section pipeline-grader-section"
      aria-labelledby="grader-title"
    >
      <div className="section-title-row">
        <h2 id="grader-title">5. Grading</h2>
      </div>
      <p>{grader.intro}</p>
      <div className="grader-primary-note">
        <h3>{grader.adjudicated.title}</h3>
        <p>{grader.adjudicated.description}</p>
        <p className="small-note">{grader.adjudicated.distinction}</p>
      </div>
      <div className="grader-cards">
        <article className="grader-card" aria-labelledby="strict-title">
          <div className="grader-card-heading">
            <h3 id="strict-title">{grader.strict.title}</h3>
            <span className="grader-method">Code · deterministic</span>
          </div>
          <p>{grader.strict.description}</p>
        </article>
        <article className="grader-card" aria-labelledby="lenient-title">
          <div className="grader-card-heading">
            <h3 id="lenient-title">{grader.lenient.title}</h3>
            <span className="grader-method">Code · deterministic</span>
          </div>
          <p className="example-cjk">{grader.lenient.description}</p>
        </article>
        <div>
          <UnderConstruction
            title={grader.semantic.title}
            description={grader.semantic.description}
            items={[...grader.semantic.steps]}
          >
            <p>
              <span className="grader-method">LLM judge</span>
            </p>
            <p>{grader.semantic.progress}</p>
            <p>
              <PlaceholderChip {...grader.semantic.placeholder} />
            </p>
          </UnderConstruction>
        </div>
      </div>
      <div className="pg-table-scroll" role="region" aria-label="Grading example" tabIndex={0}>
        <table
          role="table"
          className="pg-table pg-grading-table"
          aria-describedby="grading-example-note"
        >
          <caption>Illustrative grades for transcript variants of the same target</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                Target
              </th>
              <th role="columnheader" scope="col">
                Model output
              </th>
              <th role="columnheader" scope="col">
                Strict
              </th>
              <th role="columnheader" scope="col">
                Lenient
              </th>
              <th role="columnheader" scope="col">
                Adjudicated
              </th>
              <th role="columnheader" scope="col">
                Semantic
              </th>
              </tr>
          </thead>
          <tbody role="rowgroup">
            {grader.examples.map((example) => (
              <tr role="row" key={example.output ?? "omitted"}>
                <th role="rowheader" scope="row" data-label="Target">
                  <i lang="es">mes</i>
                </th>
                <td role="cell" data-label="Model output">
                  {example.output ?? <i>(omitted)</i>}
                </td>
                <td role="cell" data-label="Strict">
                  <GradeResult pass={example.strict} />
                </td>
                <td role="cell" data-label="Lenient">
                  <GradeResult pass={example.lenient} />
                </td>
                <td role="cell" data-label="Adjudicated">
                  <GradeResult pass={example.adjudicated} />
                </td>
                <td role="cell" data-label="Semantic">
                  <GradeResult pass={example.semantic} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pg-table-note" id="grading-example-note">
        These examples illustrate the grading rules and do not represent measured model results.
        Semantic outcomes reflect the intended rule; validation of the semantic judge is in
        progress.
      </p>
      <p>{grader.secondary}</p>
    </section>
  );
}
