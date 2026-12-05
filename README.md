# CodeSwitch Bench

This is the project site for Team #42’s code-switching speech recognition benchmark, developed for the Voice track of the Cornell Frontier AI Evals Hackathon.

Live site: https://ai-research-showcase.vercel.app

Benchmark code and data: https://github.com/JoshD94/codeswitch-bench

To run locally with Node 24 and Bun, use `bun install`, then `bun run dev`.

## GitHub Pages

In **Settings → Pages**, select **GitHub Actions** as the source. The deploy workflow
publishes pushes to `main` at https://cvepo.github.io/ai-research-showcase/.

To build the static site locally, run `bun run build:pages`. Serve
`dist/client` at `/ai-research-showcase/`, not at the server root.
