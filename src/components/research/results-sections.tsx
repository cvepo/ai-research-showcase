import { FigureSlot, TranscriptDiff } from "@/components/research/research-primitives";
import {
  benchmarkDataLayout,
  benchmarkLimitations,
  benchmarkLinks,
  finalBenchmarkFigures,
  reproductionCommands,
} from "@/content/results";
import {
  CaseOutputsFigure,
  ErrorScatterFigure,
  GradingGapFigure,
  IsolatedMissFigure,
  LanguageFigure,
  PatternFigure,
  HintFigure,
  LeaderboardFigure,
  VoiceFigure,
  FailureModesFigure,
  FinalLeaderboardFigure,
} from "./round-one-figures";
import { fullCoverageResults, percent, roundOneData, screeningData } from "@/lib/round-one-data";
import { modelName } from "@/lib/model-names";
import roundOneExportUrl from "@/data/final-figure-data.json?url";
import leaderboardExportUrl from "@/data/leaderboard-combined.json?url";
import screeningExportUrl from "@/data/round-one-screening.json?url";
import "./results-sections.css";

export function RoundOneSection() {
  const data = roundOneData;
  const overview = data?.figures.overview;
  const languageGaps = data?.figures.language_gaps;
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
          {screeningData && (
            <>
              <ErrorScatterFigure data={screeningData} />
              <section aria-labelledby="FIG-04b-title">
                <IsolatedMissFigure data={screeningData} />
                <p className="small-note">
                  <a href={screeningExportUrl} download="round-one-screening.json">
                    Download Round 1 screening data (JSON)
                  </a>
                </p>
              </section>
            </>
          )}
          <PatternFigure data={data} screening={screeningData} />
          {screeningData && <LanguageFigure data={screeningData} />}
          {languageGaps && (
            <p className="small-note">
              In the final benchmark, Pattern 1a was harder than Pattern 2a in all five languages.
              The largest gap was in {languageGaps[0].language} (
              {Math.round(languageGaps[0].gap * 100)} percentage points), and the smallest was in{" "}
              {languageGaps[1].language} ({Math.round(languageGaps[1].gap * 100)} points).
            </p>
          )}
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
  const fullCoverage = data ? fullCoverageResults(data) : [];
  const rates = fullCoverage.map((row) => row.el_adj);
  const scribe = fullCoverage.find((row) => row.id === "elevenlabs-scribe-v3");
  const assembly = fullCoverage.find((row) => row.id === "assemblyai-stt-3.7");
  const total = screeningData?.case_mes.length;
  const failed = screeningData?.case_mes.filter((row) => !row.pass_adjudicated).length;
  const translated = screeningData?.case_mes.filter(
    (row) => row.fail_label === "translated",
  ).length;
  const soundAlikes = screeningData?.case_mes.filter((row) => /\bmess\b/i.test(row.text)).length;
  const phoneticExample = screeningData?.case_mes.find((row) => row.model === "deepgram-nova-3");
  const translationExample = screeningData?.case_mes.find(
    (row) => row.model === "elevenlabs-scribe-v3",
  );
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
        <p>
          Of the {data.figures.overview.systems} systems evaluated, {rates.length} had full
          coverage. Their adjudicated pass rates ranged from {percent(Math.min(...rates))} to{" "}
          {percent(Math.max(...rates))} on the same{" "}
          {data.figures.overview.scripts.toLocaleString("en-US")} ElevenLabs clips without a
          language hint. See the <a href="#FIG-03-title">model leaderboard (Figure 3)</a>.
        </p>
      )}
      <h3>Worked example</h3>
      <p className="small-note">
        Round 1 screening results. The single-clip example uses the earlier model panel.
      </p>
      <p>
        A single clip can show differences that aggregate pass rates do not capture. In this
        example, the reference sentence is{" "}
        <em>
          “The vendor promised the shipment by the end of the <strong lang="es">mes</strong>”
        </em>
        , where <em lang="es">mes</em> is the Spanish word for “month.”
      </p>
      {screeningData && scribe && assembly && (
        <p>
          ElevenLabs Scribe v3 had a higher adjudicated pass rate than AssemblyAI Universal 3.7 in
          the final synthetic benchmark ({percent(scribe.el_adj)} vs. {percent(assembly.el_adj)}).
          On this screening clip, however, Scribe translated the target as <strong>“month”</strong>,
          while AssemblyAI recovered <em lang="es">mes</em>.
        </p>
      )}
      {screeningData ? (
        <p>
          {failed} of {total} models failed to recover the target. {soundAlikes} produced the
          phonetic substitution <strong>“mess”</strong>, {translated} translated the target as{" "}
          <strong>“month”</strong>, and AssemblyAI Universal 3.7 and OpenAI gpt-4o-transcribe
          recovered <em lang="es">mes</em>.
        </p>
      ) : (
        <p role="status">
          Model outputs are unavailable until the supplied export can be validated.
        </p>
      )}
      {phoneticExample && translationExample && phoneticExample.mer === translationExample.mer && (
        <p>
          The phonetic substitution and the translation each contribute one word-level error. Both
          yield a mixed error rate (MER) of {percent(translationExample.mer, 2)}, although only the
          translation preserves the meaning.
        </p>
      )}
      {screeningData && (
        <>
          <TranscriptDiff
            outputs={screeningData.case_mes
              .filter((row) =>
                ["deepgram-nova-3", "elevenlabs-scribe-v3", "gpt-4o-transcribe"].includes(
                  row.model,
                ),
              )
              .map((row) => ({
                model: modelName(row.model),
                target: row.pass_adjudicated
                  ? "mes"
                  : row.fail_label === "translated"
                    ? "month"
                    : "mess",
                outcome: row.pass_adjudicated
                  ? ("correct" as const)
                  : row.fail_label === "translated"
                    ? ("translated" as const)
                    : ("meaning lost" as const),
              }))}
            caption="The phonetic substitution changes the target’s meaning. The translation preserves the meaning but not the spoken word."
          />
          <CaseOutputsFigure data={screeningData} />
        </>
      )}
      <p className="small-note">
        Case ID: <code>es-1a-048</code>.
      </p>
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
