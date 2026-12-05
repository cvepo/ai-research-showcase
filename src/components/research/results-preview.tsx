import { Link } from "@tanstack/react-router";
import { benchmark, defaultFilters, leaderboard, percentage } from "@/lib/benchmark-data";

// Use the same validated export and aggregation as the interactive results.
export function ResultsPreview({ number = "1" }: { number?: string }) {
  const data = benchmark.data;
  if (!data?.metadata.isDemo) return null;
  const availableRows = leaderboard(data, defaultFilters, "wer").filter(
    (row) => row.value !== null,
  );
  const rows = availableRows.slice(0, 8);
  const maximum = Math.ceil(Math.max(...rows.map((row) => row.value ?? 0), 0.1) * 10) / 10;

  return (
    <figure className="results-preview" aria-labelledby="preview-title">
      <div className="preview-heading">
        <h3 id="preview-title">Illustrative word error rate</h3>
        <span>Dummy data · Lower is better</span>
      </div>
      <table
        className="preview-bars"
        aria-label="Illustrative word error rates for fictional models"
      >
        <thead className="sr-only">
          <tr>
            <th scope="col">Fictional model</th>
            <th scope="col">Illustrative word error rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.name}</th>
              <td>
                <div className="preview-track" aria-hidden="true">
                  <div style={{ width: `${((row.value ?? 0) / maximum) * 100}%` }} />
                </div>
                <span className="preview-rate">{percentage(row.value)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="preview-axis" aria-hidden="true">
        <span>0%</span>
        <span>{percentage(maximum / 2)}</span>
        <span>{percentage(maximum)}</span>
      </div>
      <figcaption>
        Figure {number}. Synthetic WER preview showing {rows.length} of {availableRows.length}{" "}
        fictional models.{" "}
        {rows.some((row) => row.basis === "macro") ? "Rate-only macro averages" : "Corpus rates"},
        using the same fixture and scoring adapter as the results explorer. Not measured results or
        a model ranking.{" "}
        <Link to="/benchmarks" className="text-primary underline underline-offset-4">
          View full results.
        </Link>
      </figcaption>
    </figure>
  );
}
