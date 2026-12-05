import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowDown,
  AudioLines,
  BookOpen,
  FlaskConical,
  Globe2,
  ScanText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Waveform } from "@/components/research/waveform";
import { ResultsPreview } from "@/components/research/results-preview";
import { research, site } from "@/content/research";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${site.name} — Code-switching speech research` },
      { name: "description", content: site.description },
      { property: "og:title", content: `${site.name} — Humans switch languages. Can AI keep up?` },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="research-page">
      <section className="research-section hero-section" id="introduction">
        <div className="section-inner">
          <div className="hero-meta">
            <div className="section-eyebrow">
              <span className="number">01 /</span> Multilingual speech recognition
            </div>
            <span className="annotation">
              {site.event} · {site.date}
            </span>
          </div>
          <div className="hero-main">
            <div className="hero-copy">
              <div className="section-eyebrow">
                <span className="status-dot" /> Language has no borders. Neither should AI.
              </div>
              <h1 className="hero-title">
                {research.introduction.title}
                <br />
                <span>{research.introduction.accent}</span>
              </h1>
              <p className="hero-subtitle">{research.introduction.description}</p>
              <div className="hero-actions">
                <Button asChild>
                  <Link to="/benchmarks">
                    Explore benchmarks <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <a href="#methodology">
                    Read the methodology <ArrowDown />
                  </a>
                </Button>
              </div>
              <p className="hero-disclosure">
                Research in progress. Explorer data is illustrative.
              </p>
            </div>
            <div className="speech-card">
              <div className="speech-card-top">
                <span>
                  <AudioLines size={15} /> At the language boundary
                </span>
                <span className="signal-badge">EN ↔ VI</span>
              </div>
              <div className="speech-visual" aria-hidden="true">
                <div className="signal-axis">
                  <span>ENGLISH</span>
                  <span>VIETNAMESE</span>
                </div>
                <div className="signal-wave">
                  <Waveform />
                </div>
                <span className="boundary-marker">THE SWITCH</span>
              </div>
              <div className="speech-transcript">
                <div className="example-label">01 / An everyday switch</div>
                <p className="example-sentence">
                  “I really want to get{" "}
                  <span lang="vi" className="switch-word">
                    phở
                  </span>{" "}
                  for dinner.”
                </p>
                <div className="transcript-key">
                  <span>
                    <i /> English
                  </span>
                  <span>
                    <i /> Vietnamese
                  </span>
                </div>
              </div>
              <div className="speech-card-bottom">
                <span>Illustrative sentence</span>
                <span>
                  Not a measured result <ArrowUpRightIcon />
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="section-inner hero-bottom">
          {[
            {
              icon: Globe2,
              title: "Across languages",
              label: "Code-switching, not just multilingual",
            },
            {
              icon: ScanText,
              title: "Beyond a transcript",
              label: "Word and character error analysis",
            },
            {
              icon: AudioLines,
              title: "At the switch",
              label: "Word, phrase and clause boundaries",
            },
          ].map(({ icon: Icon, title, label }) => (
            <div className="research-dimension" key={title}>
              <Icon size={21} strokeWidth={1.4} />
              <div>
                <div className="dimension-title">{title}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          ))}
          <a className="scroll-cue" href="#problem">
            The research <ArrowDown size={15} />
          </a>
        </div>
      </section>
      <nav className="research-index" aria-label="Research sections">
        <span>Inside the research</span>
        {[
          ["problem", "The problem"],
          ["related-work", "Research gap"],
          ["methodology", "Methodology"],
          ["results", "Results"],
          ["findings", "Limitations"],
        ].map(([id, label], i) => (
          <a href={`#${id}`} key={id}>
            <span>0{i + 2}</span>
            {label}
          </a>
        ))}
      </nav>
      <section className="research-section" id="problem">
        <div className="section-inner">
          <Eyebrow number="02" label="The problem" />
          <h2 className="section-heading">{research.problem.title}</h2>
          <div className="section-two-col problem-grid">
            <div>
              <p className="editorial-text">{research.problem.description}</p>
              <div className="draft-note">{research.problem.caveat}</div>
            </div>
            <div className="comparison-card">
              <div className="transcript-example">
                <div className="example-label">Reference · Hypothetical example</div>
                <p dir="auto">
                  I want to eat <span className="text-primary">phở</span> tonight.
                </p>
              </div>
              <div className="transcript-example">
                <div className="example-label">Illustrative prediction · Not a real model</div>
                <p dir="auto">
                  I want to eat <span className="error-word">four</span> tonight.
                </p>
              </div>
              <div className="annotation mt-5 comparison-caption">
                One word. A different meaning.
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="research-section" id="related-work">
        <div className="section-inner">
          <Eyebrow number="03" label="Related work & research gap" />
          <h2 className="section-heading">{research.related.title}</h2>
          <p className="editorial-text">{research.related.description}</p>
          <div className="draft-note flex items-start gap-4">
            <BookOpen className="mt-1 size-5 shrink-0 text-primary" />
            <p>{research.related.note}</p>
          </div>
          <div className="section-two-col">
            <div>
              <div className="example-label">Established context</div>
              <p className="editorial-text">
                Code-switching ASR is an existing research area. The final write-up will describe
                prior datasets and evaluations with verified citations.
              </p>
            </div>
            <div>
              <div className="example-label">Proposed diagnostic focus</div>
              <p className="editorial-text">
                Switch patterns, language direction, audio sources and practical trade-offs — only
                where the collected data supports comparison.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="research-section" id="methodology">
        <div className="section-inner">
          <Eyebrow number="04" label="Methodology" />
          <h2 className="section-heading">{research.methodology.title}</h2>
          <p className="editorial-text">{research.methodology.description}</p>
          <div className="pipeline">
            {research.methodology.pipeline.map((step, i) => (
              <div className="pipeline-step" key={step}>
                <span className="pipeline-number">0{i + 1}</span>
                <span>{step}</span>
                {i < research.methodology.pipeline.length - 1 && <ArrowRight aria-hidden="true" />}
              </div>
            ))}
          </div>
          <div className="example-label">
            Proposed switch categories · Illustrative English–Vietnamese examples
          </div>
          <table className="research-table">
            <thead>
              <tr>
                <th>Switch pattern</th>
                <th>Example reference</th>
              </tr>
            </thead>
            <tbody>
              {research.methodology.categories.map((category) => (
                <tr key={category.name}>
                  <td>{category.name}</td>
                  <td dir="auto">{category.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="annotation mt-6">
            Scoring definitions, normalization, model settings and coverage are pending. A matched
            monolingual control is a proposed extension, not an implemented claim.
          </p>
        </div>
      </section>
      <section className="research-section" id="results">
        <div className="section-inner">
          <Eyebrow number="05" label="Results preview" />
          <h2 className="section-heading">{research.results.title}</h2>
          <p className="editorial-text">{research.results.description}</p>
          <ResultsPreview />
          <div className="results-pending">
            <FlaskConical className="size-7 text-primary" />
            <div>
              <h3>Evaluation in progress</h3>
              <p>Measured results will appear here once the evaluation export is ready.</p>
            </div>
          </div>
          <Button asChild>
            <Link to="/benchmarks">
              Open the illustrative explorer <ArrowRight />
            </Link>
          </Button>
          <p className="annotation mt-6">
            Fictional models. Synthetic fixture values. No measured findings.
          </p>
        </div>
      </section>
      <section className="research-section" id="findings">
        <div className="section-inner">
          <Eyebrow number="06" label="Findings, limitations & reproducibility" />
          <h2 className="section-heading">{research.findings.title}</h2>
          <p className="editorial-text">{research.findings.description}</p>
          <div className="section-two-col">
            <div>
              <div className="example-label">Current limitations</div>
              <ul className="space-y-5 text-sm leading-7 text-muted-foreground">
                {research.findings.limitations.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="text-primary">—</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="example-label">Reproducibility</div>
              <p className="editorial-text">
                Public evaluation code, approved data and reproduction instructions will be linked
                when available. No repository or audio files have been supplied yet.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/dataset">
                  View dataset status <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <footer className="research-footer">
            <span>
              {site.name} / {site.event}
            </span>
            <span>Research draft · December 2026</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight size={12} className="-rotate-45" aria-hidden="true" />;
}

function Eyebrow({ number, label }: { number: string; label: string }) {
  return (
    <div className="section-eyebrow">
      <span className="number">{number} /</span>
      {label}
    </div>
  );
}
