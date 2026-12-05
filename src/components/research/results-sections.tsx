import { FigureSlot } from "@/components/research/research-primitives";
import {
  benchmarkDataLayout,
  benchmarkLimitations,
  benchmarkLinks,
  finalBenchmarkFigures,
  reproductionCommands,
} from "@/content/results";
import {
  CaseOutputsFigure,
  GradingGapFigure,
  GroupFigures,
  HintFigure,
  LeaderboardFigure,
  VoiceFigure,
  FailureModesFigure,
  FinalLeaderboardFigure,
} from "./round-one-figures";
import { fullCoverageResults, percent, roundOneData } from "@/lib/round-one-data";
import roundOneExportUrl from "@/data/final-figure-data.json?url";
import leaderboardExportUrl from "@/data/leaderboard-combined.json?url";
import "./results-sections.css";

export function RoundOneSection() {
  const data = roundOneData;
  const overview = data?.figures.overview;
  return (
    <section
      className="showcase-section results-section"
      id="round1"
      aria-labelledby="round1-title"
    >
      <span id="results" className="anchor-alias" aria-hidden="true" />
      <span id="findings" className="anchor-alias" aria-hidden="true" />
      <h2 id="round1-title">6. Round 1 results</h2>
      <p className="results-screening-note">
        The main condition uses the ElevenLabs synthetic voice without a language hint. The
        leaderboard also reports results for the OpenAI synthetic voice, human recordings, and
        Mini-50 where available.
      </p>
      {data && overview ? (
        <>
          <p>
            The benchmark evaluated {overview.systems} systems, including{" "}
            {overview.full_coverage_systems} models with full coverage of the{" "}
            {overview.scripts.toLocaleString("en-US")} scripts. In the main condition,{" "}
            {percent(overview.adjudicated, 0)} of transcripts from the full-coverage models
            recovered every switched word or phrase under adjudicated grading (95% CI{" "}
            {overview.adjudicated_ci95.map((value) => percent(value, 0)).join("–")}).
          </p>
          <p className="small-note">
            The full evaluation contains {overview.graded_rows.toLocaleString("en-US")} graded
            transcripts across two synthetic voices, human recordings, and language-hint conditions.
            Adjudication accepts formatting differences but not translations.{" "}
            <a href={leaderboardExportUrl} download="leaderboard-combined.json">
              Download leaderboard data (JSON)
            </a>{" "}
            or{" "}
            <a href={roundOneExportUrl} download="final-figure-data.json">
              download aggregate figure data (JSON)
            </a>
            .
          </p>
          <LeaderboardFigure data={data} />
          <GroupFigures data={data} />
          <GradingGapFigure data={data} />
          <HintFigure data={data} />
          <VoiceFigure data={data} />
          <p className="small-note">
            The failure distribution is shown in <a href="#FIG-11-title">Figure 11</a>.
          </p>
          <p className="small-note">
            Independent comparison of LLM judgments:{" "}
            {percent(data.figures.agreement.verdict_agreement, 0)} pass/fail agreement after
            applying deterministic checks (κ = {data.figures.agreement.kappa.toFixed(2)}, n ={" "}
            {data.figures.agreement.sample}). This comparison is between Haiku and Opus. Human
            agreement is still pending.
          </p>
        </>
      ) : (
        <p role="status">
          Round 1 results are unavailable because the supplied export could not be validated. No
          illustrative results are shown.
        </p>
      )}
    </section>
  );
}

export function CaseStudySection() {
  const data = roundOneData;
  const rates = data ? fullCoverageResults(data).map((row) => row.el_adj) : [];

  return (
    <section
      className="showcase-section results-section"
      id="case-study"
      aria-labelledby="case-study-title"
    >
      <h2 id="case-study-title">7. Cross-model comparison</h2>
      <p>
        The primary goal of CodeSwitch Bench is to compare speech-to-text models on identical
        code-switched audio. Models can be compared by overall pass rate, performance across switch
        patterns, and how they fail on individual clips.
      </p>
      {data && (
        <>
          <p>
            Of the {data.figures.overview.systems} systems evaluated, {rates.length} had full
            coverage. Their adjudicated pass rates ranged from {percent(Math.min(...rates))} to{" "}
            {percent(Math.max(...rates))} on the same{" "}
            {data.figures.overview.scripts.toLocaleString("en-US")} ElevenLabs clips without a
            language hint. See the <a href="#FIG-03-title">model leaderboard (Figure 3)</a>.
          </p>
          <CaseOutputsFigure data={data} />
        </>
      )}
    </section>
  );
}

export function FinalBenchmarkSection() {
  const data = roundOneData;
  return (
    <section className="showcase-section results-section" id="final" aria-labelledby="final-title">
      <h2 id="final-title">8. Final benchmark</h2>
      {data ? (
        <>
          <FinalLeaderboardFigure data={data} />
          <FailureModesFigure data={data} />
        </>
      ) : (
        <p role="status">The supplied results could not be validated.</p>
      )}
      {finalBenchmarkFigures.map((figure) => (
        <FigureSlot key={figure.id} {...figure} />
      ))}
    </section>
  );
}

export function LimitationsSection() {
  return (
    <section
      className="showcase-section results-section"
      id="limitations"
      aria-labelledby="limitations-title"
    >
      <h2 id="limitations-title">9. Limitations</h2>
      <ul className="results-limitations">
        {benchmarkLimitations.map((limitation) => (
          <li key={limitation.title}>
            <strong>{limitation.title}</strong> {limitation.body}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReproduceSection() {
  return (
    <section
      className="showcase-section results-section"
      id="reproduce"
      aria-labelledby="reproduce-title"
    >
      <h2 id="reproduce-title">10. Reproduce</h2>
      <pre className="results-commands" tabIndex={0} aria-label="Reproduction commands">
        <code>{reproductionCommands}</code>
      </pre>
      <div
        className="results-table-scroll"
        role="region"
        aria-label="Benchmark data layout"
        tabIndex={0}
      >
        <table className="results-data-table">
          <caption>Benchmark files and their contents</caption>
          <thead>
            <tr>
              <th scope="col">Path</th>
              <th scope="col">Contents</th>
            </tr>
          </thead>
          <tbody>
            {benchmarkDataLayout.map((item) => (
              <tr key={item.path}>
                <th scope="row">
                  <code>{item.path}</code>
                </th>
                <td>{item.contents}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="results-resource-links">
        <a href={benchmarkLinks.repository}>
          GitHub repo <span aria-hidden="true">↗</span>
        </a>
        <a href={benchmarkLinks.dashboard}>
          Data dashboard <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export function ResultsSections() {
  return (
    <>
      <RoundOneSection />
      <CaseStudySection />
      <FinalBenchmarkSection />
      <LimitationsSection />
      <ReproduceSection />
    </>
  );
}
