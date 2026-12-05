import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dataset,
});
function Dataset() {
  return (
    <main className="dataset-page">
      <div className="section-eyebrow">
        <span className="number">DATA /</span> Collection in progress
      </div>
      <h1 className="section-heading">Speech across language boundaries.</h1>
      <p className="editorial-text">
        The benchmark dataset is being assembled and evaluated. The final language pairs, model
        coverage and sample counts have not been confirmed.
      </p>
      <div className="draft-note">
        The explorer currently uses an illustrative fixture, not the research dataset. Example
        language pairs and transcripts do not imply confirmed evaluation coverage.
      </div>
      <h2 className="mt-14 mb-5 text-xl">Proposed dataset dimensions</h2>
      <table className="research-table">
        <thead>
          <tr>
            <th>Dimension</th>
            <th>Proposed coverage</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["Languages", "Multilingual language pairs", "Pending"],
            ["Switch patterns", "Word-level and phrase/clause-level", "Proposed"],
            ["Audio sources", "Human recordings and/or synthetic speech", "Pending"],
            ["Scoring", "WER, optional CER and a team-defined switch metric", "Pending"],
            [
              "Public artifacts",
              "Consented audio, reference text and evaluation exports",
              "Awaiting approval",
            ],
          ].map(([label, value, status]) => (
            <tr key={label}>
              <td>{label}</td>
              <td>{value}</td>
              <td>
                <span className="dataset-status">{status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-14 mb-5 text-xl">Publication & provenance</h2>
      <p className="editorial-text">
        Only approved, publishable recordings and sanitized evaluation outputs will be shared.
        Dataset documentation will include versions, source provenance, normalization conventions
        and coverage. Downloads and repository links will be added when those artifacts are
        available.
      </p>
      <Button asChild variant="outline" className="mt-8">
        <Link to="/benchmarks">
          Open illustrative benchmarks <ArrowRight />
        </Link>
      </Button>
    </main>
  );
}
