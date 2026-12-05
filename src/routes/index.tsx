import { createFileRoute, Link } from "@tanstack/react-router";
import { ResultsPreview } from "@/components/research/results-preview";
import { TeamSection } from "@/components/research/team-section";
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
  ["methodology", "Evaluation design"],
  ["results", "Results"],
  ["discussion", "Discussion"],
  ["references", "References"],
  ["team", "Team"],
] as const;

function Index() {
  return (
    <main className="report-page">
      <article aria-labelledby="report-title">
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

        <nav className="report-contents" aria-label="Report contents">
          <h2>Contents</h2>
          <ol>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="report-section" id="introduction">
          <h2 id="problem">1. Introduction</h2>
          {research.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <figure className="transcript-figure">
            <dl>
              <div>
                <dt>Reference</dt>
                <dd>
                  I really want to get <span lang="vi">phở</span> for dinner.
                </dd>
              </div>
              <div>
                <dt>Hypothetical output</dt>
                <dd>
                  I really want to get <span className="error-word">fur</span> for dinner.
                </dd>
              </div>
            </dl>
            <figcaption>
              Example 1. An illustrative word substitution at an English–Vietnamese switch. Not an
              observed model failure.
            </figcaption>
          </figure>
        </section>

        <section className="report-section" id="related-work">
          <h2>2. Related work</h2>
          {research.related.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section className="report-section" id="methodology">
          <h2>3. Evaluation design</h2>
          {research.methodology.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <table className="research-table report-table">
            <caption>Table 1. Proposed switch categories with illustrative text examples.</caption>
            <thead>
              <tr>
                <th scope="col">Switch pattern</th>
                <th scope="col">Example</th>
              </tr>
            </thead>
            <tbody>
              {research.methodology.categories.map((category) => (
                <tr key={category.name}>
                  <td>{category.name}</td>
                  <td>{category.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Scoring and aggregation</h3>
          <p>{research.methodology.scoring}</p>
          <p>
            Proposed coverage and publication requirements are described in the{" "}
            <Link to="/dataset">dataset notes</Link>.
          </p>
        </section>

        <section className="report-section" id="results">
          <h2>4. Results</h2>
          <p>{research.results.description}</p>
          <ResultsPreview />
          <p>{research.results.next}</p>
          <p className="report-resource">
            <Link to="/benchmarks">View interactive results and sample transcripts →</Link>
          </p>
        </section>

        <section className="report-section" id="discussion">
          <h2 id="findings">5. Discussion and limitations</h2>
          {research.discussion.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul>
            {research.limitations.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </section>

        <section className="report-section" id="references">
          <h2>6. References and materials</h2>
          <p>{research.references}</p>
        </section>

        <TeamSection />

        <footer className="report-footer">
          <span>
            {site.name} · {site.event}
          </span>
          <span>Working draft · {site.date}</span>
        </footer>
      </article>
    </main>
  );
}
