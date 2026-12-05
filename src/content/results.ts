// Static copy from the team spec; Round 1 numerical records live in the separate
// validated round1-figure-data.json export, not in this narrative module.

export const finalBenchmarkSteps = [
  "Final leaderboard: adjudicated / strict / lenient pass rate per model, TTS vs. human",
  "Failure-mode breakdown: meaning lost vs. translated vs. omitted, per model",
  "Whether human audio changes which models win",
  "LLM judge agreement with our hand labels",
] as const;

export const finalBenchmarkFigures = [
  {
    id: "FIG-10",
    title: "Final leaderboard, TTS vs. human",
    caption: "Same scripts, same models: synthetic vs. human voice.",
  },
  {
    id: "FIG-11",
    title: "How models fail",
    caption: "WER counts these the same. They aren't.",
  },
  {
    id: "FIG-12",
    title: "Judge vs. human agreement",
    caption: "How often the LLM judge agrees with us.",
  },
] as const;

export const benchmarkLimitations = [
  {
    title: "Curated, not random.",
    body: "The final 50 cases are picked using Round 1 model behavior. They show where models break; they don't estimate everyday accuracy.",
  },
  {
    title: "Read speech.",
    body: "Human recordings are read aloud from scripts, not spontaneous conversation.",
  },
  {
    title: "Speakers.",
    body: "Three of five languages are recorded by non-native speakers, and one speaker covers three languages. These recordings are labeled.",
  },
  {
    title: "Round 1 is TTS only.",
    body: "Some screening failures may come from the synthetic voice; Stage 2's human recordings are there to check this.",
  },
  {
    title: "No monolingual baseline.",
    body: "A failure shows the model missed the switched word. It doesn't prove the switch itself caused the miss; the model might also miss that word in a fully foreign-language sentence.",
  },
  {
    title: "LLM adjudication can make mistakes.",
    body: "It rescues formatting differences, not translations. Independent LLM agreement is not human agreement; human labels are still pending. We publish raw outputs and code grades so anyone can check.",
  },
  {
    title: "Synthetic voices change the scores.",
    body: "The main condition uses ElevenLabs audio, and the highest-scoring model is ElevenLabs Scribe. Matched runs on OpenAI TTS lower every tested model's score, including Scribe's. Round 1 is not a measure of accuracy on real speakers.",
  },
  {
    title: "Script review is unfinished.",
    body: "The scripts were written by an LLM. Not every script flagged for review has been checked by a native speaker.",
  },
] as const;

export const reproductionCommands = `git clone https://github.com/JoshD94/codeswitch-bench
cd codeswitch-bench
uv sync
python eval/run_api.py    # transcribe all clips with each model
python eval/grade.py      # → results/graded.jsonl, results/summary.json`;

export const benchmarkDataLayout = [
  { path: "tasks/", contents: "Test cases: script, switched target(s), accepted spellings" },
  {
    path: "audio/<tts|human>/<lang>/<id>",
    contents: "Audio clips (human clips as 16 kHz mono WAV)",
  },
  { path: "results/raw/<model>.jsonl", contents: "Raw transcripts" },
  { path: "results/graded.jsonl", contents: "Per-clip grades" },
  {
    path: "results/summary.json",
    contents: "Pass rates with 95% CIs by model, language, pattern, source, hint",
  },
] as const;

export const benchmarkLinks = {
  repository: "https://github.com/JoshD94/codeswitch-bench",
  dashboard: "https://codeswitch-bench.vercel.app",
} as const;
