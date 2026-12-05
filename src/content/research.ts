// Team-supplied publication copy. Measurements live in the separately validated export.
export const site = {
  name: "CodeSwitch Bench",
  event: "Cornell Frontier AI Evals Hackathon · Voice track",
  date: "December 5, 2026",
  description:
    "CodeSwitch Bench evaluates switched-word recovery in multilingual speech-to-text systems, alongside overall transcription accuracy.",
  repo: "https://github.com/JoshD94/codeswitch-bench",
  dashboard: "https://codeswitch-bench.vercel.app/",
};

export const copy = {
  problem: [
    "Code-switching is the use of more than one language within an utterance. Switched words can identify foods, locations and actions that are central to the speaker’s intended meaning.",
    "Word Error Rate (WER) weights each word equally. In an 11-word sentence, a single incorrect Spanish word contributes 9.09% WER, even when that word is essential to the meaning of the utterance.",
    "WER does not distinguish the type of substitution. Transcribing Spanish mes (month) as ‘mess’ loses its meaning; transcribing it as ‘month’ translates it. Both count as one substitution, and neither preserves the switched word. Both therefore fail the primary recovery metric.",
  ],
  design: [
    "The benchmark uses grammatical sentences with low contextual predictability to reduce the role of language-model completion.",
    "In a template such as ‘See you at the end of the ___,’ the surrounding words strongly suggest ‘month.’ The benchmark instead places switched words in contexts that provide less predictive support, requiring models to rely on the audio.",
    "This design targets recognition of the language switch rather than completion of a familiar phrase.",
  ],
};

export const patterns = [
  {
    id: "1a",
    name: "English + random foreign word",
    description: "One ordinary word, at a random position, is said in another language.",
    before: "The vendor promised the shipment by the end of the ",
    target: "mes",
    after: ".",
    lang: "es",
    real: true,
  },
  {
    id: "1b",
    name: "English + untranslatable word",
    description: "A foreign word with no clean English equivalent: foods, cities and towns.",
    before: "I’m craving ",
    target: "dish from dataset",
    after: " tonight.",
    pending: "real dish from dataset",
    real: false,
  },
  {
    id: "2a",
    name: "Foreign + random English word",
    description: "One ordinary English word dropped into a sentence in another language.",
    before: "Mañana tengo que ir al ",
    target: "dentist",
    after: ".",
    lang: "en",
    sentenceLang: "es",
    real: false,
  },
  {
    id: "2b",
    name: "Foreign + English loanword",
    description: "English slang or jargon that speakers actually borrow.",
    before: "¿Me das el ",
    target: "TLDR",
    after: " de la reunión?",
    lang: "en",
    sentenceLang: "es",
    real: false,
  },
  {
    id: "3",
    name: "Phrase-level switch",
    description: "A thought starts in one language and finishes in another.",
    before: "I went for lunch, ",
    target: "我点了虾",
    after: ".",
    lang: "zh-CN",
    real: false,
  },
] as const;
