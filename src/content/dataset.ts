// Dataset documentation is provisional; numerical records live in the validated export.
export const dataset = {
  title: "Dataset and coverage",
  summary:
    "The benchmark dataset is being assembled and evaluated. The final language pairs, model coverage and sample counts have not been confirmed.",
  fixtureNote:
    "The results explorer currently uses an illustrative fixture, not the research dataset. Its language pairs, transcripts and model names do not imply confirmed evaluation coverage.",
  coverage:
    "The proposed design separates language pairs, switch patterns and audio sources so that each can be examined in context. These dimensions describe the intended evaluation, not a completed collection.",
  dimensions: [
    {
      name: "Languages",
      description: "Multilingual language pairs",
      status: "To be confirmed",
    },
    {
      name: "Switch patterns",
      description: "Word-level and phrase- or clause-level switches",
      status: "Proposed",
    },
    {
      name: "Audio sources",
      description: "Human recordings and/or synthetic speech",
      status: "To be confirmed",
    },
    {
      name: "Scoring",
      description: "WER, optional CER and a team-defined switch metric",
      status: "Definitions pending",
    },
    {
      name: "Public materials",
      description: "Consented audio, reference transcripts and evaluation exports",
      status: "Awaiting approval",
    },
  ],
  provenance: [
    "Dataset documentation will record versions, source provenance, normalization conventions and coverage. Human recordings and synthetic speech will be documented separately rather than treated as interchangeable inputs.",
    "Scoring definitions and coverage counts are still pending. The illustrative results should not be used to infer the size, composition or performance of the research dataset.",
  ],
  publication:
    "Only approved, publishable recordings and sanitized evaluation outputs will be shared. Dataset downloads and repository links will be added when those materials are available; no research dataset or public audio is available here yet.",
};
