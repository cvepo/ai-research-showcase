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
import { modelName } from "@/lib/model-names";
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
      <h2 id="round1-title">6. Round 1 results</h2>
      <p className="results-screening-note">
        Round 1 uses TTS audio only. The main condition uses ElevenLabs TTS without a language hint.
        Stage 2 will report results on human recordings.
      </p>
      {data ? (
        <>
          <p>
            Round 1 evaluated {data.overview.models} models on{" "}
            {data.overview.scripts.toLocaleString("en-US")} scripts. Across the{" "}
            {data.full_coverage_models.length} full-coverage models,{" "}
            {percent(data.overview.pooled_full.adjudicated)} of transcripts recovered every switched
            phrase under adjudicated grading. The strict pass rate was{" "}
            {percent(data.overview.pooled_full.strict)}. Mean full-clip MER was{" "}
            {percent(data.overview.pooled_full.mean_mer)}.
          </p>
          <p className="small-note">
            Pooled main-condition denominator: {data.overview.pooled_full.n.toLocaleString("en-US")}{" "}
            model × clip evaluations. The screening run produced{" "}
            {data.overview.graded_rows.toLocaleString("en-US")} transcripts across voices and hint
            conditions. A pass requires an accepted form of every switched phrase. Adjudication
            accepts formatting differences but not translations.{" "}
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
              Pattern 1a had the lowest mean pass rate:{" "}
              {percent(data.by_category.avg_adjudicated["1a"])}.
            </li>
            <li>
              These results apply to synthetic speech and do not estimate accuracy on human speech.
            </li>
          </ul>
          <LeaderboardFigure data={data} />
          <ErrorScatterFigure data={data} />
          <GroupFigures data={data} />
          <GradingGapFigure data={data} />
          <HintFigure data={data} />
          <VoiceFigure data={data} />
          <FailureModesFigure data={data} />
          <p className="small-note">
            Independent comparison of LLM judgments:{" "}
            {percent(data.agreement.haiku_vs_opus.verdict_after_guard.agreement, 0)} pass/fail
            agreement after applying deterministic checks (κ ={" "}
            {data.agreement.haiku_vs_opus.verdict_after_guard.kappa.toFixed(2)}, n ={" "}
            {data.agreement.sample.n}). This comparison is between Haiku and Opus. Human agreement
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
      <h2 id="case-study-title">7. Case study</h2>
      <p>
        One Round 1 case uses the sentence{" "}
        <em>
          “The vendor promised the shipment by the end of the <strong lang="es">mes</strong>”
        </em>
        , where <em lang="es">mes</em> is the Spanish word for “month.”
      </p>
      {data ? (
        <p>
          {failed} of {total} models failed to recover the target. {soundAlikes} produced{" "}
          <strong>“mess”</strong>, an English phonetic substitution, while transcribing every
          English word correctly. {translated} models—ElevenLabs Scribe v3 and Gemini 3.5
          Transcribe—produced <strong>“month”</strong>, preserving the meaning but translating the
          target rather than transcribing it. AssemblyAI Universal 3.7 and OpenAI gpt-4o-transcribe
          recovered <em lang="es">mes</em>.
        </p>
      ) : (
        <p role="status">
          Model outputs are unavailable until the supplied export can be validated.
        </p>
      )}
      <p>
        In the 11-word sentence, each substitution contributes one word-level error, yielding 9.09%
        MER in both cases. MER does not distinguish between the translation and the phonetic
        substitution.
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
          <CaseOutputsFigure data={data} />
        </>
      )}
      <p className="small-note">
        Case ID: <code>es-1a-048</code>. Pronunciation review by a Spanish speaker is pending.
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
      <h2 id="final-title">8. Final benchmark</h2>
      <UnderConstruction
        title="Final results: 50 cases × TTS and human audio"
        description="Collection of human recordings and selection of final cases are in progress."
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
