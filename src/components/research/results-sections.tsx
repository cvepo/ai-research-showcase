import { PlaceholderChip, TranscriptDiff } from "@/components/research/research-primitives";
import {
  benchmarkDataLayout,
  benchmarkLimitations,
  benchmarkLinks,
  miniFiftyPrompt,
  reproductionCommands,
  testSets,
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
import { fullCoverageResults, percent, roundOneData } from "@/lib/round-one-data";
import { finalBenchmarkData } from "@/lib/final-benchmark-data";
import { MiniFiftyFigure } from "./final-benchmark-figures";
import { findings, findingsScope } from "@/content/findings";
import { Finding } from "./finding";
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
        <a href="#finding-F3">Finding F3</a> compares these results with human recordings.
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
          <p className="small-note">{findingsScope}</p>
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
          <Finding finding={findings.direction} />
          <Finding finding={findings.untranslatable} />
          <Finding finding={findings.loanword} />
          <Finding finding={findings.position} />
          <GroupFigures data={data} />
          <Finding finding={findings.script} />
          <GradingGapFigure data={data} />
          <Finding finding={findings.hint} />
          <HintFigure data={data} />
          <VoiceFigure data={data} />
          <Finding finding={findings.phonetic} />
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
  const fullCoverage = data ? fullCoverageResults(data) : [];
  const rates = fullCoverage.map((row) => row.adjudicated);
  const scribe = fullCoverage.find((row) => row.model === "elevenlabs-scribe-v3");
  const assembly = fullCoverage.find((row) => row.model === "assemblyai-stt-3.7");
  const total = data?.case_mes.length;
  const failed = data?.case_mes.filter((row) => !row.pass_adjudicated).length;
  const translated = data?.case_mes.filter((row) => row.fail_label === "translated").length;
  const soundAlikes = data?.case_mes.filter((row) => /\bmess\b/i.test(row.text)).length;
  const phoneticExample = data?.case_mes.find((row) => row.model === "deepgram-nova-3");
  const translationExample = data?.case_mes.find((row) => row.model === "elevenlabs-scribe-v3");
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
          Round 1 evaluated {data.overview.models} models. For the {fullCoverage.length} models
          evaluated on all {data.overview.scripts.toLocaleString("en-US")} scripts, adjudicated pass
          rates ranged from {percent(Math.min(...rates), 2)} to {percent(Math.max(...rates), 2)}{" "}
          under the same ElevenLabs TTS condition without a language hint. See the{" "}
          <a href="#FIG-03-title">model leaderboard (Figure 3)</a>.
        </p>
      )}
      <h3>Model comparisons</h3>
      <Finding finding={findings.open} />
      <Finding finding={findings.voice} />
      <Finding finding={findings.human} />
      <Finding finding={findings.wispr} />
      <h3>Worked example</h3>
      <p>
        A single clip can show differences that aggregate pass rates do not capture. In this
        example, the reference sentence is{" "}
        <em>
          “The vendor promised the shipment by the end of the <strong lang="es">mes</strong>”
        </em>
        , where <em lang="es">mes</em> is the Spanish word for “month.”
      </p>
      {scribe && assembly && (
        <p>
          ElevenLabs Scribe v3 had a higher adjudicated pass rate than AssemblyAI Universal 3.7 on
          the same set of scripts ({percent(scribe.adjudicated, 2)} vs.{" "}
          {percent(assembly.adjudicated, 2)}). On this clip, however, Scribe translated the target
          as <strong>“month”</strong>, while AssemblyAI recovered <em lang="es">mes</em>.
        </p>
      )}
      {data ? (
        <p>
          {failed} of {total} models failed to recover the target, including one output pending
          adjudication. {soundAlikes} produced the phonetic substitution <strong>“mess”</strong>,{" "}
          {translated} translated the target as <strong>“month”</strong>, and AssemblyAI Universal
          3.7 and OpenAI gpt-4o-transcribe recovered <em lang="es">mes</em>.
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

const failureModeLabels = {
  phonetic: "phonetic",
  translated: "translated",
  dropped: "dropped",
  other: "other",
  wrong_word: "wrong word",
  partial: "partial",
} as const;

export function FinalBenchmarkSection() {
  const data = finalBenchmarkData?.mini50;
  const selected = data?.methods.find((method) => method.selected);
  const baseline = data?.methods.find((method) => !method.selected);
  const scores = data?.models.map((model) => model.mini50) ?? [];
  const top = data?.models.find((model) => model.mini50 === Math.max(...scores));
  const bottom = data?.models.find((model) => model.mini50 === Math.min(...scores));
  return (
    <section className="showcase-section results-section" id="final" aria-labelledby="final-title">
      <h2 id="final-title">8. Final benchmark</h2>
      <p>
        The evaluation uses three test sets. Mini-50 is the submitted test set: a 50-sentence subset
        of the full benchmark, packaged for the Vals platform, that reproduces the full model
        ranking.
      </p>
      <div className="results-table-scroll" role="region" aria-label="Test sets" tabIndex={0}>
        <table role="table" className="results-data-table results-sets-table">
          <caption>Table 1. Test sets</caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                Set
              </th>
              <th role="columnheader" scope="col">
                Size
              </th>
              <th role="columnheader" scope="col">
                Audio
              </th>
              <th role="columnheader" scope="col">
                Purpose
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {testSets.map((set) => (
              <tr role="row" key={set.name}>
                <th role="rowheader" scope="row">
                  {set.name}
                </th>
                <td role="cell" data-label="Size">
                  {set.size}
                </td>
                <td role="cell" data-label="Audio">
                  {set.audio}
                </td>
                <td role="cell" data-label="Purpose">
                  {set.purpose}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && selected && baseline && top && bottom ? (
        <>
          <p>
            Mini-50 contains {data.per_cell} sentences for each language and pattern, using the
            ElevenLabs voice. Each check is a regular expression built from the accepted spellings
            of the switched word or phrase. Models receive the prompt “{miniFiftyPrompt}”
          </p>
          <h3>Selection procedure</h3>
          <ol className="results-steps">
            <li>
              Starting from the {data.candidate_pool.toLocaleString("en-US")} sentences of the full
              benchmark, we removed {data.removed_low_pass} sentences that fewer than{" "}
              {data.low_pass_threshold_models} models pass. Manual review showed that these are
              mostly faults in the synthetic audio or the answer key.
            </li>
            <li>
              We compared four selection methods (random, IRT 2PL, greedy rank-preserving and
              difficulty spread) on {data.splits} random half-splits of the models, selecting
              sentences with {data.split_models} models and scoring the other {data.split_models}.
            </li>
            <li>
              The {selected.method.toLowerCase()} method gave the best held-out ranking and the
              lowest error: Kendall τ = {selected.heldout_tau.toFixed(3)}, mean absolute error{" "}
              {selected.heldout_mae_pp.toFixed(1)} percentage points, compared with τ ={" "}
              {baseline.heldout_tau.toFixed(3)} and {baseline.heldout_mae_pp.toFixed(1)} points for{" "}
              {baseline.method.toLowerCase()} selection.
            </li>
            <li>
              We reviewed the selected sentences by hand and replaced {data.hand_swaps} with audio
              or answer-key faults, for example where the voice mispronounced{" "}
              <span lang="ja">報連相</span> or read Indonesian <i lang="id">lapar</i> as an English
              word.
            </li>
          </ol>
          <h3>Agreement with the full benchmark</h3>
          <p>
            Across all {data.in_sample.models} full-coverage models, Mini-50 scores range from{" "}
            {percent(top.mini50, 0)} ({modelName(top.id)}) to {percent(bottom.mini50, 0)} (
            {modelName(bottom.id)}), in nearly the same order as on the full benchmark. The
            distribution of failure modes is also similar:{" "}
            {Object.entries(failureModeLabels)
              .map(
                ([key, label]) =>
                  `${data.failure_modes[key as keyof typeof failureModeLabels]} ${label}`,
              )
              .join(", ")}
            .
          </p>
          <MiniFiftyFigure data={data} />
          <p className="small-note">
            Mini-50 preserves the ranking of models, not their absolute scores. Top models score
            about 5 percentage points higher on Mini-50 than on the full benchmark (for example,{" "}
            {percent(top.mini50, 0)} compared with {percent(top.full)} for {modelName(top.id)}),
            because sentences that every model fails are excluded.
          </p>
        </>
      ) : (
        <p role="status">
          Mini-50 results are unavailable because the supplied export could not be validated. No
          illustrative results are shown.
        </p>
      )}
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
