export const pipeline = {
  title: "Two AI-assisted stages",
  intro:
    "The evaluation uses synthetic speech for initial screening and human recordings for follow-up comparisons.",
  figureCaption:
    "Stage 1 screens model performance on synthetic speech. Stage 2 compares performance on matched synthetic and human recordings.",
  screeningFinding:
    "Screening identified patterns for which model performance differed. Translations and phonetic substitutions both fail target recovery but receive distinct failure labels.",
  finalStage: {
    title: "50 curated cases, each in TTS and human audio",
    description:
      "Selection of final cases from Round 1 and collection of human recordings are in progress.",
    steps: [
      { label: "Five patterns × five languages defined", done: true },
      { label: "Round 1 screening complete", done: true },
      {
        label:
          "Select 2 cases per pattern per language, prioritizing cases on which models differ over cases that all models fail",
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
    "The human and TTS recordings use the same scripts. Recordings by non-native speakers are labeled for interpretation of the results.",
  pairing:
    "Each case is assigned two recordings of the same script: one TTS recording and one human recording. A failure confined to the TTS version may reflect an effect of the synthetic voice. Pairing the two recordings permits comparison while holding the script constant.",
} as const;

export const grader = {
  title: "How we grade",
  intro:
    "Deterministic matching checks for accepted spellings. Round 1 adds an adjudication step limited to formatting differences. A separate semantic judge is in development.",
  adjudicated: {
    title: "Round 1 primary metric: adjudicated pass rate",
    description:
      "A clip passes when the transcript recovers every switched word or phrase. An LLM reviews transcripts that fail lenient matching and may accept only differences in spacing, script variants, or affix attachment. Translations remain failures.",
    distinction:
      "Formatting adjudication is distinct from semantic grading. Agreement with human annotations has not yet been assessed.",
  },
  strict: {
    title: "Strict recovery",
    description:
      "A clip passes only if every switched word or phrase appears in an accepted spelling. Before matching, the scorer applies Unicode NFKC normalization, folds case, removes punctuation, and converts traditional Chinese to simplified Chinese.",
  },
  lenient: {
    title: "Lenient recovery",
    description:
      "Lenient matching also accepts approved romanizations (e.g., xizao for 洗澡) and katakana or hangul forms. It distinguishes approved changes in script from other failures to match the target.",
  },
  semantic: {
    title: "Semantic recovery",
    description:
      "Semantic grading assesses whether the transcript preserves the target’s meaning, including through translation. For example, translating mes as “month” would pass semantic grading but fails strict, lenient, and adjudicated recovery. The planned evaluation will apply the semantic judge to all outputs and report agreement with human annotations.",
    progress: "Development of the judge prompt and assessment of agreement are in progress.",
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
    { output: "mes", strict: true, lenient: true, adjudicated: true, semantic: true },
    { output: "month", strict: false, lenient: false, adjudicated: false, semantic: true },
    { output: "mess", strict: false, lenient: false, adjudicated: false, semantic: false },
    { output: null, strict: false, lenient: false, adjudicated: false, semantic: false },
  ],
  secondary:
    "Full-clip WER and MER provide a comparison between aggregate transcription error and target recovery. Pass rates are reported with 95% bootstrap confidence intervals.",
} as const;
