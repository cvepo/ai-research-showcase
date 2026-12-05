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
    { language: "Indonesian", speaker: "Josh" },
    { language: "Korean", speaker: "Junghoon" },
    { language: "Mandarin", speaker: "Josh" },
    { language: "Japanese", speaker: "Josh" },
    { language: "Spanish", speaker: "Chimdi" },
  ],
  pairing:
    "Each case is assigned two recordings of the same script: one TTS recording and one human recording. A failure confined to the TTS version may reflect an effect of the synthetic voice. Pairing the two recordings permits comparison while holding the script constant.",
} as const;

export const grader = {
  title: "How we grade",
  intro:
    "Deterministic matching checks for accepted spellings. An LLM adjudicator then reviews the remaining failures, limited to formatting differences. A separate semantic judge assesses whether meaning is preserved.",
  adjudicated: {
    title: "Round 1 primary metric: adjudicated pass rate",
    description:
      "A clip passes when the transcript recovers every switched word or phrase. An LLM reviews transcripts that fail lenient matching and may accept only differences in spacing, script variants, or affix attachment. Translations remain failures.",
    distinction: "Formatting adjudication is distinct from semantic grading.",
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
  adjudicator: {
    title: "Adjudicated recovery",
    method: "LLM · Claude Haiku 5.5",
    description:
      "Claude Haiku 5.5 reviews transcripts that fail lenient matching, following a written rubric. It may accept formatting differences only and must quote the exact substring it accepts. A pass that relies on a spelling variant requires confirmation by Claude Opus 5.5.",
  },
  semantic: {
    title: "Semantic recovery",
    method: "LLM · semantic judge",
    description:
      "Semantic grading assesses whether the transcript preserves the target’s meaning, including through translation. For example, translating mes as “month” would pass semantic grading but fails strict, lenient, and adjudicated recovery. Semantic grades are not part of the reported results.",
  },
  validation: {
    title: "Grader validation",
    intro:
      "Code determines nearly every verdict; the adjudicator only rescues formatting differences. We checked the adjudicator against an independent model and validated the answer keys.",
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
