import {
  FigureSlot,
  PlaceholderChip,
  TranscriptDiff,
  UnderConstruction,
} from "@/components/research/research-primitives";
import {
  benchmarkDataLayout,
  benchmarkLimitations,
  benchmarkLinks,
  finalBenchmarkFigures,
  finalBenchmarkSteps,
  reproductionCommands,
} from "@/content/results";
import {
  CaseOutputsFigure,
  ErrorScatterFigure,
  GradingGapFigure,
  GroupFigures,
  HintFigure,
  IsolatedMissFigure,
  LeaderboardFigure,
  VoiceFigure,
  FailureModesFigure,
} from "./round-one-figures";
import { percent, roundOneData } from "@/lib/round-one-data";
import roundOneExportUrl from "@/data/round1-figure-data.json?url";
import "./results-sections.css";

export function RoundOneSection() {
  const data = roundOneData;
  return (
    <section
      className="showcase-section results-section"
      id="round1"
      aria-labelledby="round1-title"
    >
      <span id="results" className="anchor-alias" aria-hidden="true" />
      <span id="findings" className="anchor-alias" aria-hidden="true" />
      <p className="section-index">06 / Round 1</p>
      <h2 id="round1-title">Round 1: what screening found</h2>
      <p className="results-screening-note">
        Round 1 uses TTS audio only. The main condition is ElevenLabs TTS, with no language hint.
        Final results on human audio are coming in Stage 2.
      </p>
      {data ? (
        <>
          <p>
            We screened {data.overview.scripts.toLocaleString("en-US")} scripts across{" "}
            {data.overview.models} models. The {data.full_coverage_models.length} full-coverage
            models kept every switched phrase in {percent(data.overview.pooled_full.adjudicated)} of
            their transcripts under adjudicated grading; strict code matching passed{" "}
            {percent(data.overview.pooled_full.strict)}. Mean full-clip MER was{" "}
            {percent(data.overview.pooled_full.mean_mer)}.
          </p>
          <p className="small-note">
            Pooled main-condition denominator: {data.overview.pooled_full.n.toLocaleString("en-US")}{" "}
            model × clip evaluations. The screening run produced{" "}
            {data.overview.graded_rows.toLocaleString("en-US")} transcripts across voices and hint
            conditions. A pass requires every switched phrase in an accepted spelling; adjudication
            only rescues formatting differences. Translations still fail.{" "}
            <a href={roundOneExportUrl} download="codeswitch-bench-round1-figure-data.json">
              Download figure data (JSON)
            </a>
            . This download contains aggregate figure data and {data.case_mes.length}{" "}
            <em lang="es">mes</em> case transcripts, not the full transcript corpus.
          </p>
          <IsolatedMissFigure data={data} />
          <ul className="results-takeaways">
            <li>The top four models have overlapping confidence intervals.</li>
            <li>
              Pattern 1a is hardest: {percent(data.by_category.avg_adjudicated["1a"])} pass on
              average.
            </li>
            <li>These are synthetic-voice results, not accuracy estimates for real speakers.</li>
          </ul>
          <LeaderboardFigure data={data} />
          <ErrorScatterFigure data={data} />
          <GroupFigures data={data} />
          <GradingGapFigure data={data} />
          <HintFigure data={data} />
          <VoiceFigure data={data} />
          <FailureModesFigure data={data} />
          <p className="small-note">
            Independent LLM check:{" "}
            {percent(data.agreement.haiku_vs_opus.verdict_after_guard.agreement, 0)} pass/fail
            agreement after code guardrails (κ ={" "}
            {data.agreement.haiku_vs_opus.verdict_after_guard.kappa.toFixed(2)}, n ={" "}
            {data.agreement.sample.n}). This compares Haiku with Opus, not people. Human agreement
            is still pending.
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
  const total = data?.case_mes.length;
  const failed = data?.case_mes.filter((row) => !row.pass_adjudicated).length;
  const translated = data?.case_mes.filter((row) => row.fail_label === "translated").length;
  const soundAlikes = data?.case_mes.filter((row) => /\bmess\b/i.test(row.text)).length;
  return (
    <section
      className="showcase-section results-section"
      id="case-study"
      aria-labelledby="case-study-title"
    >
      <p className="section-index">07 / Case study</p>
      <h2 id="case-study-title">One word, {total ?? "—"} models</h2>
      <p>
        In one Round 1 case, the sentence is{" "}
        <em>
          “The vendor promised the shipment by the end of the <strong lang="es">mes</strong>”
        </em>
        , with <em lang="es">mes</em> being Spanish for “month.”
      </p>
      {data ? (
        <p>
          {failed} of {total} models failed. {soundAlikes} wrote <strong>“mess”</strong>: every
          English word correct, the Spanish word replaced by an English sound-alike. {translated}{" "}
          models—ElevenLabs Scribe v3 and Gemini 3.5—wrote <strong>“month”</strong>: they kept the
          meaning but translated instead of transcribing. AssemblyAI STT 3.7 and GPT-4o-transcribe
          got <em lang="es">mes</em> right.
        </p>
      ) : (
        <p role="status">
          Model outputs are unavailable until the supplied export can be validated.
        </p>
      )}
      <p>
        Both substitutions are a single error out of 11 words, so both score 9.09% MER (word-level
        here). MER treats them as the same mistake. They aren’t.
      </p>
      {data && (
        <>
          <TranscriptDiff
            outputs={data.case_mes
              .filter((row) =>
                ["deepgram-nova-3", "elevenlabs-scribe-v3", "gpt-4o-transcribe"].includes(
                  row.model,
                ),
              )
              .map((row) => ({
                model: row.model,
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
            caption="A sound-alike loses meaning. A translation keeps meaning, but is not a transcription."
          />
          <CaseOutputsFigure data={data} />
        </>
      )}
      <p className="small-note">
        Case ID: <code>es-1a-048</code>. A Spanish-speaker pronunciation check is still pending.
      </p>
      <div className="results-case-audio" aria-labelledby="case-audio-title">
        <h3 id="case-audio-title">Listen to the case</h3>
        <p>
          TTS clip: <PlaceholderChip label="Audio coming soon" todo="audio/tts/es/<id>.mp3 path" />
        </p>
        <p className="results-muted">Human (coming soon)</p>
      </div>
    </section>
  );
}

export function FinalBenchmarkSection() {
  return (
    <section className="showcase-section results-section" id="final" aria-labelledby="final-title">
      <p className="section-index">08 / Final benchmark</p>
      <h2 id="final-title">Final results</h2>
      <UnderConstruction
        title="Final results: 50 cases × TTS and human audio"
        description="Recording human audio and selecting final cases."
        items={finalBenchmarkSteps.map((label) => ({ label, done: false }))}
      >
        <div className="results-figure-stack">
          {finalBenchmarkFigures.map((figure) => (
            <FigureSlot key={figure.id} {...figure} />
          ))}
        </div>
        <p className="small-note">
          Failure-mode labels:{" "}
          <PlaceholderChip label="Judge labels pending" todo="field name once judge is done" />.{" "}
          Judge comparison: <PlaceholderChip label="Hand labels pending" todo="file" />.
        </p>
      </UnderConstruction>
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
      <p className="section-index">09 / Limitations</p>
      <h2 id="limitations-title">What this does and doesn’t show</h2>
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
      <p className="section-index">10 / Reproduce</p>
      <h2 id="reproduce-title">Run it yourself</h2>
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
          <caption>Data layout</caption>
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
