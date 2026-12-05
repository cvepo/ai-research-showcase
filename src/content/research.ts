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
  repositories: [
    {
      label: "Project site repository",
      href: "https://github.com/cvepo/ai-research-showcase",
      description: "Source code for this project site.",
    },
    {
      label: "Benchmark repository",
      href: site.repo,
      description: "Complete benchmark code, test files, evaluations, and internal tools.",
    },
  ],
  problem: [
    "Code-switching is the use of more than one language within an utterance. Examples include naming a dish in another language after ‘I’m craving,’ inserting ‘TLDR’ into a Spanish sentence, and starting an utterance in English and completing it in Mandarin. The switched expression can identify a dish, place, or action central to the utterance’s meaning.",
    "Word error rate (WER) weights word errors equally. In an 11-word sentence with one Spanish word, an error on that word yields 9.09% WER if the rest of the transcript is correct. Although approximately 91% of the words are correct, the error can alter the meaning of the utterance.",
    "WER assigns the same penalty to the phonetic substitution ‘mess’ and the English translation ‘month’ for the Spanish target mes: each is one substitution. The first alters the meaning; the second preserves it. Neither preserves the switched word, so both fail the primary target recovery criterion.",
  ],
  design: [
    "The benchmark uses grammatical sentences with low contextual predictability to reduce the role of language-model completion.",
    "In a sentence frame such as ‘See you at the end of the ___,’ a model can infer ‘month’ from the surrounding words without identifying it in the audio. The test design uses less predictable targets to reduce this possibility.",
    "The evaluation aims to distinguish recognition of the spoken target from completion of a familiar sentence.",
  ],
};

export const patterns = [
  {
    id: "1a",
    name: "English + random foreign word",
    description:
      "One common word from another language occurs at a randomly selected position in an English sentence.",
    before: "The vendor promised the shipment by the end of the ",
    target: "mes",
    after: ".",
    lang: "es",
    real: true,
  },
  {
    id: "1b",
    name: "English + untranslatable word",
    description:
      "A non-English term with no direct English equivalent occurs in an English sentence. Examples include names of foods, cities, and towns.",
    before: "I’m craving ",
    target: "dish from dataset",
    after: " tonight.",
    pending: "real dish from dataset",
    real: false,
  },
  {
    id: "2a",
    name: "Foreign + random English word",
    description: "One common English word occurs within a sentence in another language.",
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
    description:
      "An English slang or technical term used as a loanword occurs in a sentence in another language.",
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
    description: "An utterance begins in one language and concludes with a phrase in another.",
    before: "I went for lunch, ",
    target: "我点了虾",
    after: ".",
    lang: "zh-CN",
    real: false,
  },
] as const;
