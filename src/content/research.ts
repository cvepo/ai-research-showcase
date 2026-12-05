// Team-supplied publication copy. Measurements live in the separately validated export.
export const site = {
  name: "CodeSwitch Bench",
  event: "Cornell Frontier AI Evals Hackathon · Voice track",
  date: "December 5, 2026",
  description:
    "Speech-to-text models get most words right. We test the word a multilingual speaker says in another language.",
  repo: "https://github.com/JoshD94/codeswitch-bench",
  dashboard: "https://codeswitch-bench.vercel.app/",
};

export const navigation = [
  ["problem", "Problem"],
  ["patterns", "Patterns"],
  ["pipeline", "Pipeline"],
  ["grader", "Grader"],
  ["round1", "Results"],
  ["case-study", "Case study"],
  ["final", "Benchmark"],
  ["reproduce", "Reproduce"],
] as const;

export const copy = {
  problem: [
    "Multilingual people don’t talk in one language at a time. They say ‘I’m craving’ and then name a dish in their own language. They drop ‘TLDR’ into a Spanish sentence. They start a thought in English and finish it in Mandarin. This is code-switching, and the word that switches is often the one carrying the meaning: the food, the place, the action.",
    "Standard speech-to-text evaluation uses Word Error Rate (WER), which counts every word equally. In an 11-word sentence, missing the one Spanish word costs 9.09% WER. The transcript looks 91% right, but the meaning can be gone.",
    "WER also can’t tell how a model failed. Writing ‘mess’ for Spanish mes (month) and writing ‘month’ are each one substitution, so both get the same WER. One loses the meaning; the other translates it. Neither preserves the switched word, so both fail our primary recovery metric.",
  ],
  design: [
    "Our sentences are grammatical but hard to predict. That’s deliberate.",
    "In a templated sentence like ‘See you at the end of the ___,’ a model can guess ‘month’ from context without really hearing the word. That tests autocomplete, not hearing. We write sentences where the switched word can’t be guessed from the words around it, so the model has to recognize it from the audio.",
    "We want to know whether models actually hear the language switch, or just complete a familiar sentence.",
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
