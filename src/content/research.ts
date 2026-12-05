export const site = {
  name: "Team #42",
  event: "Cornell Frontier AI Evals",
  date: "December 5, 2026",
  description: "A research report on evaluating multilingual code-switching in speech recognition.",
};

// Working prose lives here; numerical exports remain in src/data and use the shared adapter.
export const research = {
  title: "Evaluating code-switching in speech recognition",
  abstract:
    "Code-switching is the use of more than one language within a conversation, sentence, or phrase. This project examines how automatic speech recognition systems handle these transitions. We propose a comparison across language pairs, switch patterns, and audio sources, with the aim of understanding where transcription errors occur rather than reducing performance to a single score. This report describes the proposed evaluation; measured results and conclusions are not yet available.",
  introduction: [
    "Multilingual speakers may borrow a word, switch languages for a phrase, or finish a thought in another language. These transitions are part of everyday speech. A useful speech recognition system needs to transcribe the whole utterance, including the words spoken at the boundary between languages.",
    "Recognizing two languages independently does not establish how a system performs when they occur together. A language switch may be brief, and the surrounding sentence may remain mostly in one language. Our research question is whether transcription quality changes with the form and direction of the switch, and how those changes differ across models.",
    "We approach this as a diagnostic evaluation. Alongside aggregate error rates, we plan to inspect individual transcripts and compare subsets of the data. The example below illustrates the kind of substitution an evaluation could examine; it is not an observed model response.",
  ],
  related: [
    "The project focuses on recognition at the language boundary. We are interested in how language direction, word-level versus phrase-level switching, and the source of the audio interact with transcription quality. These distinctions motivate the proposed comparisons in this report.",
    "The literature review is ongoing. We do not claim that code-switching evaluation is new, or that this project establishes a new state of the art. Prior benchmarks, language coverage, and scoring conventions will be compared once their sources and bibliographic details have been verified.",
  ],
  methodology: {
    paragraphs: [
      "The proposed evaluation starts with reference transcripts and audio inputs. Speech recognition systems produce predictions, which are then scored against the references using a documented normalization policy. Language pair, switch pattern, audio source, and model configuration are intended to remain attached to each evaluation record.",
      "Word-level switches and phrase- or clause-level switches are considered separately. Human recordings and synthetic speech are possible input sources, but they should not be treated as interchangeable. The final dataset composition, recording provenance, and model list are still being established.",
    ],
    categories: [
      { name: "English → non-English word", example: "I need to buy some nước mắm." },
      { name: "Non-English → English word", example: "Hôm nay mình có một meeting." },
      { name: "Phrase / clause switch", example: "I went out for lunch, rồi mình đi học." },
    ],
    scoring:
      "Word error rate (WER) compares word-level substitutions, deletions, and insertions with the reference. Character error rate (CER) provides a complementary character-level view where available. Corpus rates require scorer-provided reference counts; rate-only exports are reported as macro averages instead. Failed runs and missing values remain visible and are never interpreted as zero error.",
  },
  results: {
    description:
      "Evaluation is in progress. The figure below uses dummy data so the presentation of results can be reviewed before real exports are ready. All model names and values are fictional. They do not establish model rankings, language coverage, or research findings.",
    next: "The companion results explorer provides language-pair and switch-pattern views, individual example transcripts, and filtered data downloads. When an approved evaluation export is available, the report will discuss the measured results in context, including coverage and unsuccessful runs.",
  },
  discussion: [
    "No conclusions about model performance can be drawn from the illustrative data. The eventual analysis will consider aggregate error rates alongside individual examples, with attention to whether an error occurs at a language switch or elsewhere in the utterance.",
    "Interpretation will depend on the dataset and scoring choices. Limited language coverage may restrict generalization, and synthetic audio may introduce artifacts that differ from human recordings. These factors will be documented with the evaluation rather than treated as incidental details.",
  ],
  limitations: [
    "Language pairs, model coverage, and sample counts have not been confirmed.",
    "Human and synthetic audio need separate provenance and coverage reporting.",
    "Normalization, aggregation, and failure-scoring policies require final documentation.",
    "Public audio, citations, and reproduction links require approval and verification.",
  ],
  references:
    "Verified citations and links to related work will be added after the literature review. Dataset documentation, evaluation configurations, and reproducibility materials will accompany the approved research exports.",
};
