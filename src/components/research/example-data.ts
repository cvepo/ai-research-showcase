// Teaching fixtures only. These are not model predictions or benchmark records.
export const pairedContextExample = {
  target: "洗澡",
  meaning: "to shower",
  durationMs: 4800,
  contexts: [
    {
      id: "monolingual",
      label: "Monolingual context",
      language: "Mandarin",
      lang: "zh-CN",
      reference: ["我", "现在", "想", "去", "洗澡", "。"],
      prediction: ["我", "现在", "想", "去", "洗澡", "。"],
      targetIndex: 4,
      recovered: true,
      translation: "I want to go shower now.",
      separator: "",
    },
    {
      id: "mixed",
      label: "Mixed-language context",
      language: "English + Mandarin",
      lang: "en",
      reference: ["I", "wanna", "go", "洗澡", "now."],
      prediction: ["I", "wanna", "go", "shower", "now."],
      targetIndex: 3,
      recovered: false,
      translation: "The same target, inside an English sentence.",
      separator: " ",
    },
  ],
} as const;

export const wordErrorExample = {
  reference: ["I", "want", "to", "eat", "饺子", "tonight."],
  targetIndex: 4,
  meaning: "dumplings",
  scenarios: {
    target: {
      label: "Error on target",
      prediction: ["I", "want", "to", "eat", "dumplings", "tonight."],
      errorIndex: 4,
      recovered: false,
      explanation:
        "Every surrounding English word is correct, but 饺子 was translated rather than transcribed. The target is not recovered.",
    },
    context: {
      label: "Error in context",
      prediction: ["I", "need", "to", "eat", "饺子", "tonight."],
      errorIndex: 1,
      recovered: true,
      explanation:
        "One English word changes, but 饺子 is preserved. Overall WER is identical, while the target is recovered.",
    },
  },
} as const;

// An explicit teaching-only variant list, not the study's approved annotations.
export const targetGradingExample = {
  native: "洗澡",
  acceptedVariants: ["洗澡", "xǐzǎo", "xi zao"],
  representations: {
    native: {
      label: "Native script",
      output: "洗澡",
      lang: "zh-CN",
      strict: true,
      variantAware: true,
      explanation:
        "The native-script target is present. Both strict and variant-aware recovery pass.",
    },
    transliteration: {
      label: "Accepted transliteration",
      output: "xǐzǎo",
      lang: "zh-Latn-pinyin",
      strict: false,
      variantAware: true,
      explanation:
        "The writing system changes, but this transliteration is on the example’s predefined accepted list. Variant-aware recovery passes; strict recovery does not.",
    },
    translation: {
      label: "Translation",
      output: "shower",
      lang: "en",
      strict: false,
      variantAware: false,
      explanation:
        "The meaning is translated into English, not transcribed in an accepted representation of the spoken target. Neither recovery rule passes.",
    },
  },
} as const;
