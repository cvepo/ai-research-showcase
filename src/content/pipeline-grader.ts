export const pipeline = {
  title: "Two AI-assisted stages",
  intro: "We used AI to search broadly, then humans to check what we found.",
  figureCaption:
    "Stage 1 finds where models break at scale. Stage 2 checks those failures on real human speech.",
  models: [
    "gpt-transcribe",
    "gpt-4o-transcribe",
    "gemini-3.5-transcribe",
    "assemblyai-stt-3.7",
    "mai-transcribe-2",
    "voxtral-mini-transcribe-3",
    "grok-stt",
    "ElevenLabs scribe_v3",
    "Deepgram nova-3",
  ],
  screeningFinding:
    'Screening did two things: it showed which patterns separate models, and it exposed a gap in our first grader, which marked a correct translation ("month") the same as a phonetic mistake ("mess").',
  finalStage: {
    title: "50 curated cases, each in TTS and human audio",
    description: "Selecting the final cases from Round 1 and recording human versions.",
    steps: [
      { label: "Five patterns × five languages defined", done: true },
      { label: "Round 1 screening complete", done: true },
      {
        label:
          "Select 2 cases per pattern per language (favor cases that split models, not ones every model fails)",
        done: false,
      },
      { label: "Record human audio for all 50", done: false },
      { label: "Run all models on TTS + human audio (100 clips)", done: false },
      { label: "Grade and publish results", done: false },
    ],
  },
  speakers: [
    { language: "Indonesian", speaker: "Josh", native: "Yes" },
    { language: "Korean", speaker: "Junghoon", native: "Yes" },
    { language: "Mandarin", speaker: "Josh", native: "No (L2)" },
    { language: "Japanese", speaker: "Josh", native: "No (L2)" },
    { language: "Spanish", speaker: "Chimdi", native: "No (L2)" },
  ],
  recordingCaption:
    "Human recordings are read aloud from the same scripts as the TTS clips. Non-native recordings are labeled so results can be read with that in mind.",
  pairing:
    "Every case gets two recordings of the same script: one TTS, one human. If a model only fails on the TTS version, the problem may be the synthetic voice, not the model. Pairing the two keeps us from blaming models for TTS artifacts.",
} as const;

export const pipelinePlaceholders = {
  modelCount: { label: "N models", todo: "N speech-to-text models" },
  evaluationCount: {
    label: "Evaluation total",
    todo: '1,250 — confirm unit, e.g. "1,250 model × clip evaluations"',
  },
  additionalModels: {
    label: "Additional models pending",
    todo: "List remaining models from dashboard so the total matches N (e.g. Omnilingual CTC 300M, Wispr Flow, open-weight models)",
  },
} as const;

export const grader = {
  title: "How we grade",
  intro:
    "Code checks wherever an answer can be checked exactly. A model judge only where meaning needs judgment.",
  strict: {
    title: "Strict recovery",
    description:
      "A clip passes only if every switched word or phrase appears in an accepted spelling. Before matching we normalize text: Unicode NFKC, case folding, punctuation removed, traditional → simplified Chinese.",
  },
  lenient: {
    title: "Lenient recovery",
    description:
      'Same check, but also accepts approved romanizations (e.g. xizao for 洗澡). Separates "didn’t hear the word" from "heard it, wrote it in a different script."',
  },
  semantic: {
    title: "Semantic recovery",
    description:
      'Did the model keep the meaning, even by translating? mes → "month" passes here and fails strict. The judge runs on every output, passes and fails alike, and we report how often it agrees with our own hand labels.',
    progress: "Judge prompt and agreement check in progress.",
    steps: [
      { label: "Finalize the judge prompt", done: false },
      { label: "Check agreement against hand-labeled outputs", done: false },
    ],
    placeholder: {
      label: "Judge validation pending",
      todo: "Judge model, agreement % and κ on N hand-labeled outputs",
    },
  },
  examples: [
    { output: "mes", strict: true, lenient: true, semantic: true },
    { output: "month", strict: false, lenient: false, semantic: true },
    { output: "mess", strict: false, lenient: false, semantic: false },
    { output: null, strict: false, lenient: false, semantic: false },
  ],
  secondary:
    "We also report full-clip WER and MER, to show how much the aggregate number hides. All pass rates come with 95% bootstrap confidence intervals.",
} as const;
