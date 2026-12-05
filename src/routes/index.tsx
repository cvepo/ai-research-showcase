import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import {
  PlaceholderChip,
  UnderConstruction,
  FigureSlot,
  TranscriptDiff,
} from "@/components/research/research-primitives";
import { site, copy, patterns } from "@/content/research";
import { teamMembers } from "@/content/team";
import { PipelineSection } from "@/components/research/pipeline-section";
import { GraderSection } from "@/components/research/grader-section";
import { roundOneData, percent } from "@/lib/round-one-data";

const count = (value: number) => value.toLocaleString("en-US");

const title = "The one word that matters — CodeSwitch Bench";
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
  const isolatedMisses = roundOneData?.only_key_wrong;
  const mesOutputs = roundOneData?.case_mes;
  const mesFailures = mesOutputs?.filter((row) => !row.pass_adjudicated).length;
  return (
    <main className="showcase-page" id="top">
      <section className="showcase-hero" aria-labelledby="page-title">
        <p className="eyebrow">Frontier AI Evals · Voice track · Team #42</p>
        <h1 id="page-title">The one word that matters.</h1>
        <p className="hero-intro">
          When multilingual speakers switch languages, the word they switch is often the one
          carrying the meaning. We test whether speech-to-text (STT) models keep it.
        </p>
        {isolatedMisses && (
          <div className="hero-finding">
            <p>
              <strong>{percent(isolatedMisses.share)}</strong> of failed Spanish and Indonesian
              clips missed only the switched word.
            </p>
            <p className="small-note">
              {count(isolatedMisses.latin_failures_only_key_wrong)} of{" "}
              {count(isolatedMisses.latin_failures)} failed clips · {isolatedMisses.n_models} models
              · TTS audio
            </p>
          </div>
        )}
        <div className="text-links">
          <a href="#patterns">
            See the patterns <span aria-hidden="true">↓</span>
          </a>
          <a href={site.repo}>
            GitHub repo <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <TranscriptDiff />
      </section>
      <section className="showcase-section" id="problem" aria-labelledby="problem-title">
        <p className="section-index">01 / The problem</p>
        <h2 id="problem-title">WER can’t see the word that matters</h2>
        {copy.problem.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {roundOneData ? (
          <>
            <dl className="problem-stats">
              <div>
                <dt>{count(roundOneData.overview.scripts)}</dt>
                <dd>scripted clips, across five languages and five patterns</dd>
              </div>
              <div>
                <dt>{roundOneData.overview.models}</dt>
                <dd>models evaluated · two have partial coverage</dd>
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
              Round 1 is TTS-only. The <em lang="es">mes</em> count includes one pending
              adjudication, counted as a failure.
            </p>
          </>
        ) : (
          <p className="small-note">
            The supplied results are unavailable. No illustrative values are substituted.
          </p>
        )}
      </section>
      <section className="showcase-section" id="patterns" aria-labelledby="patterns-title">
        <p className="section-index">02 / The patterns</p>
        <h2 id="patterns-title">Five ways people switch languages</h2>
        <p>
          Each test is one sentence with one switch. We cover five patterns across five languages:
          Indonesian, Mandarin, Japanese, Spanish and Korean.
        </p>
        <div className="pattern-grid wide-content">
          {patterns.map((pattern) => (
            <article key={pattern.id} className="pattern-card">
              <span className="pattern-id">{pattern.id}</span>
              <h3>{pattern.name}</h3>
              <p>{pattern.description}</p>
              <blockquote lang={"sentenceLang" in pattern ? pattern.sentenceLang : "en"}>
                {pattern.before}
                {"pending" in pattern ? (
                  <PlaceholderChip todo={pattern.pending} label={pattern.target} />
                ) : (
                  <span className="target-word" lang={pattern.lang}>
                    {pattern.target}
                  </span>
                )}
                {pattern.after}
              </blockquote>
              <span className="small-note">
                {pattern.real ? "Round 1 test case" : "Illustrative example"}
              </span>
            </article>
          ))}
        </div>
        <p className="small-note">
          Illustrative examples will be replaced with real test cases.{" "}
          <PlaceholderChip
            todo="Swap in one real example per pattern from tasks/"
            label="Dataset examples pending"
          />
        </p>
        <FigureSlot
          id="FIG-01"
          title="Coverage across patterns and languages"
          caption="Every pattern is tested in every language."
        />
      </section>
      <section className="showcase-section" id="design" aria-labelledby="design-title">
        <p className="section-index">03 / Test design</p>
        <h2 id="design-title">Unusual on purpose</h2>
        {copy.design.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="sentence-comparison">
          <div>
            <h3>Predictable</h3>
            <p>
              See you at the end of the <span className="target-word">month</span>.
            </p>
            <span className="small-note">Guessable from context. What we avoid.</span>
          </div>
          <div>
            <h3>Low-predictability</h3>
            <p>
              <PlaceholderChip
                todo="Pick one real low-predictability sentence from the dataset"
                label="Dataset example"
              />
            </p>
            <span className="small-note">Has to be heard. What we use.</span>
          </div>
        </div>
      </section>
      <PipelineSection />
      <GraderSection />
      <section className="showcase-section" id="round1">
        <span id="results" className="anchor-alias" aria-hidden="true" />
        <span id="findings" className="anchor-alias" aria-hidden="true" />
        <h2>Screening results</h2>
        <UnderConstruction
          title="Results and case study"
          description="The completed narrative is being added. Charts will follow when the team supplies verified data."
        />
      </section>
      <section className="showcase-section" id="case-study">
        <h2>One word, many models</h2>
        <p className="small-note">The supplied case-study results are being integrated.</p>
      </section>
      <section className="showcase-section" id="final">
        <h2>Final benchmark</h2>
        <UnderConstruction
          title="TTS and human audio"
          description="Human recordings and the final case selection are in progress."
        />
      </section>
      <section className="showcase-section" id="reproduce">
        <h2>Run it yourself</h2>
        <p className="small-note">
          Reproduction instructions are being added. <a href={site.repo}>Evaluation repository ↗</a>
        </p>
      </section>
      <section className="showcase-section team-section" id="team" aria-labelledby="team-title">
        <p className="section-index">11 / The team</p>
        <h2 id="team-title">Team #42</h2>
        <p>
          {site.event}
          <br />
          {site.date}
        </p>
        <ul className="team-list">
          {teamMembers.map(({ name }) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
      <footer className="showcase-footer">
        <span>CodeSwitch Bench · Work in progress</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
