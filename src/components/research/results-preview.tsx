import { benchmark, defaultFilters, leaderboard, percentage } from "@/lib/benchmark-data";
import { DemoNotice } from "@/components/benchmark/demo-notice";

// Reuse the validated explorer export and scorer, never invent a second set of results.
export function ResultsPreview() {
  const data = benchmark.data;
  if (!data?.metadata.isDemo) return null;
  const rows = leaderboard(data, defaultFilters, "wer").filter((row) => row.value !== null);
  const maximum = Math.max(...rows.map((row) => row.value ?? 0), 0.01);

  return (
    <div className="results-preview">
      <div className="preview-heading">
        <div>
          <div className="example-label">Explorer preview / Word error rate</div>
          <h3>Different models. One shared comparison.</h3>
        </div>
        <DemoNotice />
      </div>
      <p className="preview-description">
        Fictional models and synthetic values, shown only to preview the visuals. Lower is better.
      </p>
      <table
        className="preview-bars"
        aria-label="Illustrative word error rates for fictional models"
      >
        <thead className="sr-only">
          <tr>
            <th>Fictional model</th>
            <th>Illustrative word error rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id}>
              <th scope="row">
                <span className="preview-rank">0{i + 1}</span>
                {row.name}
              </th>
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
      <p className="annotation">
        Synthetic fixture · Not a measured ranking · Explore filters and sample transcripts in the
        full explorer.
      </p>
    </div>
  );
}
