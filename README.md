# CodeSwitch Bench

A minimal, light-mode research presentation for Team #42’s Cornell Frontier AI Evals Hackathon project. Built with TanStack Start, React, TypeScript and Tailwind v4. The benchmark runs offline; this site has no backend, accounts or live model calls.

## Run locally

Use Node 24 and the pinned Bun version in `package.json`.

```sh
bun install
bun run dev
```

## Checks

```sh
bunx vitest run --maxWorkers=2
bunx tsc --noEmit
bun run lint
NITRO_PRESET=vercel bun run build
```

## Publication structure

- `/` is the single-page research report, with a project-name-only header, numbered sections, static transcript comparisons, completed methods, Round 1 results, limitations and team credits. Section URLs remain shareable.
- `/benchmarks` redirects to `/#round1`; `/dataset` redirects to `/#patterns`. The old fictional-model explorer is no longer public.
- Introductory narrative and labels live in `src/content/research.ts`. Companion sections keep copy in their own content modules. Confirmed team names live in `src/content/team.ts`.
- Numerical results come from `src/data/leaderboard-combined.json` (the team-supplied leaderboard) and `src/data/final-figure-data.json` (aggregates from the team’s final results summary). Both are validated by `src/lib/round-one-data.ts`. Invalid data is unavailable, never replaced with synthetic results. Main-condition aggregates exclude partial-coverage systems.
- Shared publication components live in `src/components/research/research-primitives.tsx`. Missing figures and audio remain explicit placeholders. Stage 2, human-label agreement and semantic grading are not presented as finished.
- Current Chinese examples use a small self-hosted Noto Sans SC subset under its included OFL license. New CJK characters require updating the subset and CSS Unicode range, not just the text.

Evaluation code and artifacts: https://github.com/JoshD94/codeswitch-bench

## Vercel

The stable shared development/demo URL is https://ai-research-showcase.vercel.app. Keep that URL while iterating with the team.

Use Vercel’s TanStack Start framework preset. The checked-in `vercel.json` installs the pinned Bun lockfile and builds the Nitro Vercel output. Do not add an SPA catch-all rewrite or set a static output directory. No environment variables or paid services are required for this presentation. Pull-request previews may require Vercel sign-in.
