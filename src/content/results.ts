// Static copy from the team spec; Round 1 numerical records live in the separate
// validated round1-figure-data.json export, not in this narrative module.

export const testSets = [
  {
    name: "Full benchmark",
    size: "1,250 sentences (5 languages × 5 patterns × 50)",
    audio: "ElevenLabs and OpenAI voices",
    purpose: "Screening and the main findings",
  },
  {
    name: "Human set",
    size: "101 sentences",
    audio: "Human recordings and both synthetic voices",
    purpose: "Comparison of synthetic and human speech",
  },
  {
    name: "Mini-50 (submitted)",
    size: "50 sentences (2 per language and pattern)",
    audio: "ElevenLabs voice",
    purpose: "A small set that reproduces the full ranking",
  },
] as const;

export const miniFiftyPrompt =
  "Transcribe the attached audio clip exactly as spoken… do not translate any word.";

export const benchmarkLimitations = [
  {
    title: "Case selection.",
    body: "The final 50 cases are selected based on Round 1 model performance. These cases illustrate observed failures but do not provide a representative estimate of accuracy in everyday speech.",
  },
  {
    title: "Read speech.",
    body: "Human recordings consist of read speech rather than spontaneous conversation.",
  },
  {
    title: "Round 1 audio source.",
    body: "Some screening failures may reflect properties of the synthetic voice. Stage 2 uses human recordings to assess this possibility.",
  },
  {
    title: "No monolingual baseline.",
    body: "Failure to recover a switched word does not establish that the language switch caused the error. The model may also fail to recover the word in a monolingual sentence in the target language.",
  },
  {
    title: "Adjudicator validation.",
    body: "The adjudicator accepts formatting differences but not translations. Agreement between LLMs does not establish agreement with human annotations, which are pending. Raw outputs and deterministic grades are available for inspection.",
  },
  {
    title: "Sensitivity to TTS voice.",
    body: "The main condition uses ElevenLabs audio, and ElevenLabs Scribe v3 has the highest observed score. In matched runs using OpenAI TTS, scores are lower for every tested model, including ElevenLabs Scribe v3. Round 1 does not estimate accuracy on human speech.",
  },
  {
    title: "Incomplete script review.",
    body: "An LLM generated the scripts. Native-speaker review of the flagged scripts is incomplete.",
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
