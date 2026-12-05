export const site = {
  name: "Team #42",
  event: "Cornell Frontier AI Evals",
  date: "December 5, 2026",
  description: "A research benchmark exploring multilingual code-switching in speech recognition.",
};

export const research = {
  introduction: {
    title: "Humans switch languages.",
    accent: "Can AI keep up?",
    description:
      "A word borrowed. A phrase switched. A thought finished in another language. We’re exploring how speech recognition handles the way people actually talk.",
  },
  problem: {
    title: "Being multilingual isn’t the same as understanding multilingual speech.",
    description:
      "Real conversations don’t stay inside language boundaries. Speakers borrow a word, switch a phrase, or finish a thought in another language. A system that recognizes each language independently may still misinterpret the moment they meet.",
    caveat:
      "This is a hypothetical substitution, not an observed model failure. Whether and how models struggle will be determined by the evaluation.",
  },
  related: {
    title: "Look beyond a single accuracy score.",
    description:
      "We’re investigating recognition at the language boundary: how switch patterns, language direction and audio source interact with transcription quality. Our aim is a diagnostic comparison, not a claim to be the first code-switching benchmark.",
    note: "Literature review in progress. Candidate research leads include DECM, SwitchLingua, HiKE, CoSE-E and AfriSwitch. Bibliographic details, source links and novelty claims require verification before publication.",
  },
  methodology: {
    title: "Follow the conversation. Measure the switch.",
    description:
      "The proposed evaluation separates word-level and phrase-level switches, with human recordings and synthetic audio considered as input sources. The final coverage and scoring conventions will be documented alongside the export.",
    pipeline: [
      "Reference text / recordings",
      "Audio inputs",
      "Speech recognition",
      "Transcript scoring",
      "Comparisons",
    ],
    categories: [
      { name: "English → non-English word", example: "I need to buy some nước mắm." },
      { name: "Non-English → English word", example: "Hôm nay mình có một meeting." },
      { name: "Phrase / clause switch", example: "I went out for lunch, rồi mình đi học." },
    ],
  },
  results: {
    title: "Where do speech models struggle?",
    description:
      "Evaluations are in progress. No measured rankings or research conclusions are available in this draft. The explorer uses fictional models to preview how results will be presented.",
  },
  findings: {
    title: "Evidence first. Conclusions next.",
    description:
      "Findings will be authored after the results have been reviewed. Language coverage, audio provenance, model configurations, scoring conventions and failed runs will be disclosed so comparisons can be interpreted in context.",
    limitations: [
      "Language and model coverage is not yet confirmed.",
      "Synthetic speech may introduce artifacts distinct from human recordings.",
      "Normalization, aggregation and failure-scoring policies need final documentation.",
      "Public audio, citations and reproduction links require approval and verification.",
    ],
  },
};
