import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import {
  PlaceholderChip,
  FigureSlot,
  TranscriptDiff,
} from "@/components/research/research-primitives";
import { site, copy, patterns } from "@/content/research";
import { teamMembers } from "@/content/team";
import { PipelineSection } from "@/components/research/pipeline-section";
import { GraderSection } from "@/components/research/grader-section";
import { modelName } from "@/lib/model-names";
import { fullCoverageResults, percent, roundOneData } from "@/lib/round-one-data";
import { ResultsSections } from "@/components/research/results-sections";

const count = (value: number) => value.toLocaleString("en-US");

const title = "CodeSwitch Bench: Evaluating Speech-to-Text Models on Code-Switched Speech";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: site.description },
      { property: "og:title", content: title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Showcase,
});

export function Showcase() {
  const topModels = roundOneData
    ? fullCoverageResults(roundOneData)
        .sort((a, b) => b.adjudicated - a.adjudicated)
        .slice(0, 3)
    : [];
  const mesOutputs = roundOneData?.case_mes;
  const mesFailures = mesOutputs?.filter((row) => !row.pass_adjudicated).length;
  return (
    <main className="showcase-page" id="top">
      <section className="showcase-hero" aria-labelledby="page-title">
        <p className="eyebrow">Frontier AI Evals · Voice track · Team #42</p>
        <h1 id="page-title">{title}</h1>
        <p className="paper-authors">{teamMembers.map((member) => member.name).join(", ")}</p>
        <div className="paper-abstract">
          <h2 className="abstract-title">Abstract</h2>
          <p className="hero-intro">
            CodeSwitch Bench compares speech-to-text models on their ability to recover switched
            words and phrases, separately from overall transcription accuracy. The full benchmark
            uses 1,250 synthesized sentences; a 101-sentence human set adds human recordings, and
            Mini-50, a 50-sentence subset, is the submitted test set. Semantic grading remains in
            progress.
          </p>
          {topModels.length > 0 && (
            <>
              <p className="hero-intro abstract-results">
                Among models with full coverage, the three highest adjudicated pass rates in the
                main Round 1 condition (ElevenLabs TTS without a language hint) were:
              </p>
              <ol className="hero-intro abstract-ranking">
                {topModels.map(({ model, adjudicated }) => (
                  <li key={model}>
                    {modelName(model)}: {percent(adjudicated, 2)}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
        <div className="text-links">
          <a href={site.repo}>
            GitHub repo <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <TranscriptDiff />
      </section>
      <section className="showcase-section" id="problem" aria-labelledby="problem-title">
        <h2 id="problem-title">1. Problem</h2>
        {copy.problem.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {roundOneData ? (
          <>
            <dl className="problem-stats">
              <div>
                <dt>{count(roundOneData.overview.scripts)}</dt>
                <dd>scripts, across five languages and five patterns</dd>
              </div>
              <div>
                <dt>{roundOneData.overview.models}</dt>
                <dd>models evaluated, two with partial coverage</dd>
              </div>
              <div>
                <dt>
                  {mesFailures}/{mesOutputs?.length}
                </dt>
                <dd>
                  models failed the <em lang="es">mes</em> case
                </dd>
              </div>
            </dl>
            <p className="small-note">
              Round 1 uses TTS audio only. For the <em lang="es">mes</em> case, the failure count
              includes one output pending adjudication.
            </p>
          </>
        ) : (
          <p className="small-note">
            The supplied results are unavailable. No illustrative values are substituted.
          </p>
        )}
      </section>
      <section className="showcase-section" id="patterns" aria-labelledby="patterns-title">
        <h2 id="patterns-title">2. Switch patterns</h2>
        <p>
          Each test consists of one sentence with one language switch. The evaluation covers five
          patterns across five languages: Indonesian, Mandarin, Japanese, Spanish and Korean.
        </p>
        <div className="pattern-table-wrap" role="region" aria-label="Switch patterns">
          <table role="table" className="pattern-table">
            <caption>Switch patterns with one example sentence each</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  ID
                </th>
                <th role="columnheader" scope="col">
                  Pattern
                </th>
                <th role="columnheader" scope="col">
                  Example
                </th>
                <th role="columnheader" scope="col">
                  Source
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {patterns.map((pattern) => (
                <tr role="row" key={pattern.id}>
                  <th role="rowheader" scope="row" className="pattern-id" data-label="ID">
                    {pattern.id}
                  </th>
                  <td role="cell" data-label="Pattern">
                    <span className="pattern-name">{pattern.name}</span>
                    <span className="pattern-description">{pattern.description}</span>
                  </td>
                  <td
                    role="cell"
                    className="pattern-example"
                    data-label="Example"
                    lang={"sentenceLang" in pattern ? pattern.sentenceLang : "en"}
                  >
                    {pattern.before}
                    {"pending" in pattern ? (
                      <PlaceholderChip todo={pattern.pending} label={pattern.target} />
                    ) : (
                      <span className="target-word" lang={pattern.lang}>
                        {pattern.target}
                      </span>
                    )}
                    {pattern.after}
                  </td>
                  <td role="cell" className="pattern-source" data-label="Source">
                    {pattern.real ? "Round 1 test case" : "Illustrative"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small-note">
          Examples identified as illustrative will be replaced with cases from the benchmark.{" "}
          <PlaceholderChip
            todo="Swap in one real example per pattern from tasks/"
            label="Dataset examples pending"
          />
        </p>
        <FigureSlot
          id="FIG-01"
          title="Coverage across patterns and languages"
          caption="The evaluation includes each pattern in each language."
        />
      </section>
      <section className="showcase-section" id="design" aria-labelledby="design-title">
        <h2 id="design-title">3. Test design</h2>
        {copy.design.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="sentence-comparison">
          <div>
            <h3>Predictable</h3>
            <p>
              See you at the end of the <span className="target-word">month</span>.
            </p>
            <span className="small-note">The surrounding words strongly suggest the target.</span>
          </div>
          <div>
            <h3>Low-predictability</h3>
            <p>
              <PlaceholderChip
                todo="Pick one real low-predictability sentence from the dataset"
                label="Dataset example"
              />
            </p>
            <span className="small-note">
              The target is designed to be difficult to infer from context alone.
            </span>
          </div>
        </div>
      </section>
      <PipelineSection />
      <GraderSection />
      <ResultsSections />
      <section className="showcase-section team-section" id="team" aria-labelledby="team-title">
        <h2 id="team-title">11. Team</h2>
        <ul className="team-list">
          {teamMembers.map(({ name }) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
      <footer className="showcase-footer">
        <div>
          <p>CodeSwitch Bench · Work in progress</p>
          <ul className="footer-repositories" role="list">
            {copy.repositories.map(({ label, href, description }) => (
              <li key={href}>
                <a href={href}>{label}</a>: {description}
              </li>
            ))}
          </ul>
        </div>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
