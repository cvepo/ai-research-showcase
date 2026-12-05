import { createFileRoute, Link } from "@tanstack/react-router";
import { dataset } from "@/content/dataset";
import { site } from "@/content/research";

export const Route = createFileRoute("/dataset")({
  head: () => ({
    meta: [
      { title: `${site.name} — Dataset & coverage` },
      {
        name: "description",
        content:
          "Dataset status, proposed coverage and publication requirements for the code-switching speech benchmark.",
      },
      { property: "og:title", content: `${site.name} — Dataset & coverage` },
      {
        property: "og:description",
        content: "Explore the proposed dataset design and current publication status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dataset,
});
function Dataset() {
  return (
    <main className="report-page">
      <article aria-labelledby="dataset-title">
        <header className="report-header">
          <p className="report-kicker">{site.event} · Dataset notes</p>
          <h1 id="dataset-title">{dataset.title}</h1>
          <p className="report-byline">
            {site.name} <span aria-hidden="true">·</span> {site.date}
          </p>
          <p className="report-status">Working draft · Collection in progress</p>
        </header>

        <section className="report-abstract" aria-labelledby="dataset-status-title">
          <h2 id="dataset-status-title">Current status</h2>
          <p>{dataset.summary}</p>
        </section>

        <section className="report-section" aria-labelledby="dataset-coverage-title">
          <h2 id="dataset-coverage-title">1. Proposed coverage</h2>
          <p>{dataset.coverage}</p>
          <table className="research-table report-table">
            <caption>Table 1. Proposed dataset dimensions; coverage is not yet confirmed.</caption>
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                <th scope="col">Proposed coverage</th>
              </tr>
            </thead>
            <tbody>
              {dataset.dimensions.map((dimension) => (
                <tr key={dimension.name}>
                  <td style={{ width: "35%" }}>{dimension.name}</td>
                  <td>
                    {dimension.description}
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Status: {dimension.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{dataset.fixtureNote}</p>
        </section>

        <section className="report-section" aria-labelledby="dataset-provenance-title">
          <h2 id="dataset-provenance-title">2. Documentation and provenance</h2>
          {dataset.provenance.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section className="report-section" aria-labelledby="dataset-publication-title">
          <h2 id="dataset-publication-title">3. Publication and access</h2>
          <p>{dataset.publication}</p>
          <p className="report-resource">
            <Link to="/benchmarks">Explore illustrative results →</Link>
          </p>
          <p className="report-resource">
            <Link to="/">Read the research report →</Link>
          </p>
        </section>

        <footer className="report-footer">
          <span>{site.name} · Dataset notes</span>
          <span>Working draft · {site.date}</span>
        </footer>
      </article>
    </main>
  );
}
