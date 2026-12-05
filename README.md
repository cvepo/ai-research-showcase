# Team #42 — code-switching speech benchmark

Light-mode research report built with TanStack Start, React, TypeScript, Tailwind v4 and Recharts. No backend, accounts, live inference or paid services.

## Run locally

```sh
bun install
bun run dev
```

## Checks

```sh
bunx vitest run --maxWorkers=2
bun run build
```

## Deploy to Vercel

Import this repository in Vercel using the TanStack Start framework preset. The checked-in
`vercel.json` installs the pinned Bun lockfile and runs the production build. Nitro detects
Vercel automatically and generates its Build Output API bundle; do not set a static output
directory or add a catch-all SPA rewrite. No environment variables or paid services are required.

The shared development/demo site is https://ai-research-showcase.vercel.app. Publish the active
revision to the production alias while the report is being drafted so the team can keep one public
link. Git-connected pull-request branches also get preview deployments, which may require sign-in.

## Site structure

- `/`: a long-form report with an abstract, contents, six numbered sections, a synthetic WER figure and transcript example. Edit the title and prose in `src/content/research.ts`; figures use the separate validated export.
- `/benchmarks`: a vertically scrollable horizontal grouped accuracy chart sized for 30 STT models, with model names on the left and five input-idea bars per row, plus WER/CER, language and switch-pattern comparisons, searchable model filters, sample inspection and filtered JSON download. Model, access, input-idea and cohort filters, sort order and selected samples are shareable in URL search parameters.
- `/dataset`: honest collection and publication status.

## Replace illustrative data

1. Export approved results using the frontend-facing shape validated in `src/lib/benchmark-data.ts`. An adapter may transform the evaluation harness output; do not rewrite the harness.
2. Place the export in `src/data/benchmark.json`. Change the single import in `src/lib/benchmark-data.ts` from `demo.json` to `benchmark.json`.
3. Set `metadata.isDemo` to `false` only for real, verified evaluation results. Add scoring definitions and approved links to metadata. Invalid exports show an unavailable state, never demo fallback.
4. Cross-check corpus rates, coverage, failure policies and group comparisons with the official scorer. Current aggregation prefers complete scorer denominators and labels rate-only macro averages. Failures/skips are reported separately, not scored as zero. Models with different coverage have explicit scored/eligible counts; this draft does not force a common-sample intersection.
5. Update name and narrative in `src/content/research.ts`. Verify citations and findings before publishing.
6. Rebuild and redeploy.

The fixture uses fictional models, synthetic metric values and hypothetical transcripts. Values are **not calculated from those example transcripts**. Language and source labels are illustrative, not confirmed coverage. No public audio has been supplied. There is no switch-accuracy tab because its scoring rule is not agreed. Cost and latency plots await comparable measured data.

The accuracy scoring definition is **to be confirmed**; the chart currently reads explicit synthetic `metrics.accuracy` values (ratios from 0 to 1), never derives accuracy from WER, and labels group summaries as means of available values. Missing or failed values are not zero. Before importing real accuracy results, agree on the scorer and aggregation policy and update `metadata.metricDefinitions.accuracy`. Each sample can carry `inputIdea` (`1a`, `1b`, `2a`, `2b`, `3`); shared labels and colors live in `src/content/input-ideas.ts`. The five whiteboard conditions are English + random foreign word, English + foreign loanword, foreign language + random English word, foreign language + English loanword, and phrase-level switching. Fixture assignments are illustrative, not an evaluated corpus.

## Team handoff

Needed for final publication: approved evaluation export, scorer definitions and failure policy, actual coverage and model settings, reviewed research findings, verified citations, approved audio, public repository/data links and reproduction instructions copied from the real evaluation repository. The final name is undecided.
