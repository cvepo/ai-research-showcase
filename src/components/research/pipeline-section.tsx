import { pipeline } from "@/content/pipeline-grader";
import summary from "@/data/pipeline-summary.json";
import { modelName } from "@/lib/model-names";
import { StatusBadge, UnderConstruction } from "@/components/research/research-primitives";
import "./pipeline-grader.css";

const count = (value: number) => value.toLocaleString("en-US");

function PipelineFigure() {
  return (
    <figure
      className="pipeline-figure"
      data-figure-id="FIG-02"
      aria-labelledby="pipeline-figure-title"
    >
      <div className="pipeline-figure-title" id="pipeline-figure-title">
        <span>FIG-02</span> Pipeline diagram
      </div>
      <div className="pipeline-flow">
        <div className="pipeline-stage">
          <h3>
            <small>Stage 1 · Done</small>Screening
          </h3>
          <ol aria-label="Screening steps">
            <li>
              <span className="pipeline-step-number" aria-hidden="true">
                01
              </span>
              LLM-written scripts
            </li>
            <li>
              <span className="pipeline-step-number" aria-hidden="true">
                02
              </span>
              ElevenLabs TTS audio
            </li>
            <li>
              <span className="pipeline-step-number" aria-hidden="true">
                03
              </span>
              {summary.models} STT models
            </li>
            <li>
              <span className="pipeline-step-number" aria-hidden="true">
                04
              </span>
              Auto-grade
            </li>
          </ol>
          <p className="pipeline-stage-note">
            {count(summary.scripts)} scripts · {count(summary.gradedTranscripts)} graded transcripts
            across all runs
          </p>
        </div>
        <div className="pipeline-selection">
          <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path
              d="M4 8 27 20v8L4 40M27 24h17m-6-6 6 6-6 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Select cases that split models</span>
        </div>
        <div className="pipeline-stage pipeline-stage-pending">
          <h3>
            <small>Stage 2</small>Final benchmark
            <StatusBadge status="in-progress" />
          </h3>
          <p className="pipeline-pending-node">
            50 curated cases<small>5 languages × 5 patterns × 2</small>
          </p>
          <div className="pipeline-audio-pair" aria-label="Two recordings of each script">
            <p className="pipeline-pending-node">TTS audio</p>
            <p className="pipeline-pending-node">Human audio</p>
          </div>
          <p className="pipeline-pending-node">Same models, same grader</p>
        </div>
      </div>
      <figcaption>{pipeline.figureCaption}</figcaption>
    </figure>
  );
}

export function PipelineSection() {
  return (
    <section
      id="pipeline"
      className="showcase-section pipeline-grader-section"
      aria-labelledby="pipeline-title"
    >
      <div className="section-title-row">
        <h2 id="pipeline-title">4. Pipeline</h2>
      </div>
      <p>{pipeline.intro}</p>
      <PipelineFigure />

      <div className="pg-subsection">
        <h3>Stage 1: Screening</h3>
        <p>
          An LLM generated {count(summary.scripts)} code-switched scripts covering all five patterns
          and languages. We synthesized audio with ElevenLabs text-to-speech and evaluated{" "}
          {summary.models} speech-to-text models. Across all runs, including conditions with
          language hints and a second TTS voice, we assessed target recovery in{" "}
          {count(summary.gradedTranscripts)} transcripts.
        </p>
        <p className="small-note">
          The main condition uses ElevenLabs TTS without a language hint:{" "}
          {summary.fullCoverageModels} models cover all {count(summary.scripts)} clips (
          {count(summary.mainConditionTranscripts)} transcripts). Partial coverage:{" "}
          {summary.partialCoverage
            .map((model) => `${modelName(model.model)}, ${count(model.clips)} clips`)
            .join("; ")}
          .
        </p>
        <p>{pipeline.screeningFinding}</p>
        <h4>Models evaluated in Round 1</h4>
        <dl>
          <div className="pipeline-model-group">
            <dt>Closed models (API)</dt>
            <dd>
              <ul className="pipeline-model-list" role="list">
                {summary.closedModels.map((model) => (
                  <li key={model}>{modelName(model)}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="pipeline-model-group">
            <dt>Open models</dt>
            <dd>
              <ul className="pipeline-model-list" role="list">
                {summary.openModels.map((model) => (
                  <li key={model}>{modelName(model)}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>

      <div className="pg-subsection">
        <h3>Stage 2: Final benchmark</h3>
        <UnderConstruction
          title={pipeline.finalStage.title}
          description={pipeline.finalStage.description}
          items={[...pipeline.finalStage.steps]}
        />
        <div
          className="pg-table-scroll"
          role="region"
          aria-label="Recording assignments"
          tabIndex={0}
        >
          <table className="pg-table" aria-describedby="recording-note">
            <caption>Human recording assignments by language and speaker</caption>
            <thead>
              <tr>
                <th scope="col">Language</th>
                <th scope="col">Speaker</th>
                <th scope="col">Native speaker?</th>
              </tr>
            </thead>
            <tbody>
              {pipeline.speakers.map((assignment) => (
                <tr key={assignment.language}>
                  <th scope="row">{assignment.language}</th>
                  <td>{assignment.speaker}</td>
                  <td>{assignment.native}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="pg-table-note" id="recording-note">
          {pipeline.recordingCaption}
        </p>
        <h4>Why both TTS and human audio</h4>
        <p>{pipeline.pairing}</p>
      </div>
    </section>
  );
}
