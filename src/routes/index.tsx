import { createFileRoute, Link } from "@tanstack/react-router";
import { ResultsPreview } from "@/components/research/results-preview";
import { TeamSection } from "@/components/research/team-section";
import { PairedContextFigure } from "@/components/research/paired-context-figure";
import { TargetRecoveryFigure } from "@/components/research/target-recovery-figure";
import { TargetGradingFigure } from "@/components/research/target-grading-figure";
import { research, site } from "@/content/research";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${research.title} — ${site.name}` },
      { name: "description", content: site.description },
      { property: "og:title", content: research.title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const sections = [
  ["introduction", "Introduction"],
  ["related-work", "Related work"],
  ["dataset-design", "Dataset construction"],
  ["methodology", "Evaluation methodology"],
  ["results", "Results"],
  ["discussion", "Discussion"],
  ["limitations", "Limitations and ethics"],
  ["conclusion", "Conclusion"],
] as const;

function ReportContents({ className }: { className: string }) {
  return (
    <nav className={`report-contents ${className}`} aria-label="Report contents">
      <h2>Contents</h2>
      <ol>
        {sections.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`}>{label}</a>
          </li>
        ))}
      </ol>
      <ul className="report-contents-extras">
        <li>
          <a href="#references">References and materials</a>
        </li>
        <li>
          <a href="#team">Team</a>
        </li>
      </ul>
    </nav>
  );
}

function Index() {
  return (
    <main className="report-shell">
      <aside className="report-outline">
        <ReportContents className="report-desktop-contents" />
      </aside>
      <article className="report-page" aria-labelledby="report-title">
        <header className="report-header">
          <p className="report-kicker">{site.event} · Research report</p>
          <h1 id="report-title">{research.title}</h1>
          <p className="report-byline">
            {site.name} <span aria-hidden="true">·</span> {site.date}
          </p>
          <p className="report-status">
            Working draft. Figures use illustrative data; measured results are pending.
          </p>
        </header>

        <section className="report-abstract" aria-labelledby="abstract-title">
          <h2 id="abstract-title">Abstract</h2>
          <p>{research.abstract}</p>
        </section>

        <ReportContents className="report-inline-contents" />

        <section className="report-section" id="introduction" aria-labelledby="problem">
          <h2 id="problem">1. Introduction</h2>
          {research.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <blockquote className="report-question">{research.question}</blockquote>
          <PairedContextFigure number="1" />
        </section>

        <section className="report-section" id="related-work" aria-labelledby="related-title">
          <h2 id="related-title">2. Related work</h2>
          {research.related.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section
          className="report-section"
          id="dataset-design"
          aria-labelledby="dataset-design-title"
        >
          <h2 id="dataset-design-title">3. Dataset construction</h2>
          {research.dataset.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <table className="research-table report-table">
            <caption>Table 1. Proposed conditions for the primary matched-pair comparison.</caption>
            <thead>
              <tr>
                <th scope="col">Condition</th>
                <th scope="col">Design</th>
              </tr>
            </thead>
            <tbody>
              {research.dataset.conditions.map((condition) => (
                <tr key={condition.name}>
                  <th scope="row">{condition.name}</th>
                  <td>{condition.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Proposed coverage and publication requirements are described in the{" "}
            <Link to="/dataset">dataset notes</Link>.
          </p>
        </section>

        <section className="report-section" id="methodology" aria-labelledby="methodology-title">
          <h2 id="methodology-title">4. Evaluation methodology</h2>
          {research.methodology.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <dl className="report-metric-definitions">
            {research.methodology.metrics.map((metric) => (
              <div key={metric.name}>
                <dt>{metric.name}</dt>
                <dd>
                  <strong>{metric.question}</strong>
                  <p>{metric.detail}</p>
                </dd>
              </div>
            ))}
          </dl>
          <TargetRecoveryFigure number="2" />
          <h3>Accepted representations</h3>
          <p>{research.methodology.recovery}</p>
          <TargetGradingFigure number="3" />
          <h3>Paired comparison</h3>
          <p>{research.methodology.comparison}</p>
          <h3>Aggregation and current data</h3>
          <p>{research.methodology.scoring}</p>
        </section>

        <section className="report-section" id="results" aria-labelledby="results-title">
          <h2 id="results-title">5. Results</h2>
          <p>{research.results.description}</p>
          <ResultsPreview number="4" />
          <h3>Planned analysis</h3>
          <ul>
            {research.results.planned.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{research.results.next}</p>
          <p className="report-resource">
            <Link to="/benchmarks">View interactive results and sample transcripts →</Link>
          </p>
        </section>

        <section className="report-section" id="discussion" aria-labelledby="findings">
          <h2 id="findings">6. Discussion</h2>
          {research.discussion.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section className="report-section" id="limitations" aria-labelledby="limitations-title">
          <h2 id="limitations-title">7. Limitations and ethics</h2>
          <ul>
            {research.limitations.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </section>

        <section className="report-section" id="conclusion" aria-labelledby="conclusion-title">
          <h2 id="conclusion-title">8. Conclusion</h2>
          <p>{research.conclusion}</p>
        </section>

        <section className="report-section" id="references" aria-labelledby="references-title">
          <h2 id="references-title">References and materials</h2>
          <ul className="report-references">
            {research.references.map((reference) => (
              <li key={reference.url}>
                <a href={reference.url}>{reference.label}</a>
              </li>
            ))}
          </ul>
          <h3>Project materials</h3>
          <dl className="report-materials">
            <div>
              <dt>
                <Link to="/benchmarks">Interactive results</Link>
              </dt>
              <dd>
                Current illustrative figures, comparisons, transcripts, and filtered downloads.
              </dd>
            </div>
            <div>
              <dt>
                <Link to="/dataset">Dataset notes</Link>
              </dt>
              <dd>Draft coverage, recording provenance, and publication status.</dd>
            </div>
            <div>
              <dt>
                <a href="https://github.com/cvepo/ai-research-showcase">Website repository</a>
              </dt>
              <dd>
                Source for this presentation. Evaluation code and approved research artifacts will
                be linked separately.
              </dd>
            </div>
          </dl>
        </section>

        <TeamSection />

        <footer className="report-footer">
          <span>
            {site.name} · {site.event}
          </span>
          <span>Working draft · {site.date}</span>
          <a href="#report-title">Back to top ↑</a>
        </footer>
      </article>
    </main>
  );
}
