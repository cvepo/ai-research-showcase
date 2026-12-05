export const site = {
  name: "Team #42",
  event: "Cornell Frontier AI Evals",
  date: "December 5, 2026",
  description:
    "A research report on lexical target recovery in monolingual and English-dominant speech.",
};

// Working prose lives here; numerical exports remain in src/data and use the shared adapter.
export const research = {
  title: "Beyond Word Error Rate: Evaluating Non-English Lexical Insertions in English Speech",
  abstract:
    "Overall transcription accuracy can conceal errors on the words that matter most. This study asks whether speech recognition systems recover the same non-English lexical target when it is spoken in its own language and when it is inserted into English speech. The proposed evaluation compares matched, human-read recording pairs using overall error, context-only error, Point-of-Interest Error Rate, and target recovery. This working report presents the research question and draft evaluation design. Dataset counts, model configurations, measured results, and conclusions remain pending; the current figures are illustrative.",
  introduction: [
    "Multilingual speakers frequently alternate between languages within a conversation or utterance. This study focuses on lexical insertions: a word or expression from one language appearing within the grammatical structure of another. Here, English is the matrix language and the inserted expression comes from an embedded language.",
    "An English-dominant utterance containing a Mandarin expression requires a speech recognition system to preserve that expression, rather than substitute an English sound-alike, translate it, or omit it. A transcript may get every surrounding word right while losing the designated target.",
    "Word Error Rate counts edits across a transcript, without distinguishing the role of the affected words. But a missed insertion alone does not establish a code-switching-specific difficulty: the system might also miss the same word in monolingual speech. A matched comparison helps separate those cases.",
  ],
  question:
    "How does embedding a non-English lexical target within English speech affect its recovery relative to a matched monolingual context?",
  related: [
    "Code-switching datasets support evaluation in multilingual conversational settings. ASCEND, for example, documents spontaneous Chinese–English conversations. Our proposed study addresses a narrower diagnostic question by holding the lexical target and speaker constant across two recording conditions.",
    "Localized metrics address a different question from overall transcript quality. PIER evaluates annotated points of interest; target recovery asks whether an entire designated expression appears in an accepted written form. These views are complementary, not interchangeable. Work comparing code-switching metrics also motivates careful treatment of orthography, transliteration, and normalization.",
    "The bibliography below links the sources behind these distinctions. The broader literature review and quantitative comparisons in the supplied draft are still being checked; no state-of-the-art or novelty claim is made here.",
  ],
  dataset: {
    paragraphs: [
      "Each proposed primary evaluation unit is a pair of human-read recordings produced by the same speaker. One places the target in a monolingual utterance in its original language; the other places the identical target in English-dominant speech. The comparison preserves the target and speaker, while acknowledging that surrounding phonetics and prosody can still differ.",
      "References should contain exactly one occurrence of the designated target. Candidate targets with ambiguous matches elsewhere in the reference are excluded. Recording quality, script adherence, language proficiency, and the matching procedure need to be documented before reporting results.",
      "The primary paired comparison is distinct from synthetic recordings, reverse-direction insertions, and phrase-level switching. Those conditions may support separate exploratory analyses, but should not be pooled with the primary human-read comparison without identification.",
    ],
    conditions: [
      { name: "Monolingual", description: "Target inside an utterance in its original language" },
      {
        name: "English-dominant",
        description: "The same target inserted into an English utterance",
      },
      {
        name: "Held constant",
        description: "Speaker, target identity, and ASR configuration within a pair",
      },
    ],
  },
  methodology: {
    paragraphs: [
      "The task is verbatim transcription, not translation. The same model configuration should be used for both recordings in each primary pair. Exact model identifiers, language-selection behavior, prompts, inference dates, failed requests, and retry rules must accompany the eventual export.",
      "The draft analysis combines full-transcript quality with localized diagnostics. A single aggregate score cannot establish whether an inserted target was recovered, and a recovered target does not establish that the rest of the transcript is correct.",
    ],
    metrics: [
      {
        name: "WER / MER",
        question: "How much of the complete transcript is wrong?",
        detail:
          "Edit distance over documented language-appropriate units; includes the target and context.",
      },
      {
        name: "Context-only WER",
        question: "Were the surrounding words transcribed correctly?",
        detail:
          "Excludes edits assigned to the annotated target region under a fixed alignment policy.",
      },
      {
        name: "PIER",
        question: "How much error occurs at the annotated target?",
        detail: "An alignment-based, localized error measure, complementary to binary recovery.",
      },
      {
        name: "Target recovery rate",
        question: "Was the complete designated expression recovered?",
        detail: "Aggregates binary decisions under a predefined list of accepted representations.",
      },
    ],
    recovery:
      "Strict recovery accepts the approved native-script representation. Variant-aware recovery also accepts predefined orthographic or transliteration variants that preserve lexical identity. Translations, omissions, and unrelated phonetic substitutions do not count as recovery. Actual variant lists and normalization rules require bilingual review and a documented freeze point; this page does not establish that those steps have been completed.",
    comparison:
      "The proposed primary comparison is the paired difference in variant-aware target recovery between monolingual and mixed-language recordings. A positive monolingual-minus-mixed gap would indicate lower recovery in the mixed condition. Reporting both-recovered, monolingual-only, mixed-only, and neither-recovered outcomes would distinguish context-associated failures from persistent recognition difficulties. Uncertainty estimates must preserve the paired design and be interpreted conditional on the evaluated speakers.",
    scoring:
      "Corpus rates require scorer-provided reference counts; rate-only exports are reported as macro averages instead. Missing values and failed runs are not zero error. The current explorer supports the validated export's available metrics; the proposed PIER, context-only error, and target-recovery analyses require an approved scoring implementation and export before they can be shown as measured results.",
  },
  results: {
    description:
      "Measured results are not yet available. The figure below demonstrates the presentation using a validated dummy export: all model names and values are fictional. This WER preview is not the proposed paired target-recovery analysis and does not support model rankings or empirical conclusions.",
    planned: [
      "Target recovery in matched monolingual and mixed-language recordings, with pair counts and uncertainty.",
      "Target failures when surrounding-context error is zero, with the number of eligible predictions.",
      "Agreement and differences between overall error, PIER, strict recovery, and variant-aware recovery.",
      "Auditable paired predictions and speaker-level breakdowns, including unsuccessful runs.",
    ],
    next: "The companion results explorer provides the current interactive figures, sample transcripts, comparison controls, and filtered downloads. Approved measured exports will replace the illustrative fixture; pending counts and estimates are not filled with invented values.",
  },
  discussion: [
    "Recovering a target in monolingual speech but missing it in a matched mixed-language recording would be consistent with a recognition difficulty associated with the change in linguistic context. Missing it in both conditions would not, by itself, establish a code-switching-specific failure.",
    "Context-only error would help examine whether target failures coexist with accurate surrounding English. Variant-aware recovery would make individual grading decisions inspectable, but would not measure partial correctness or overall transcript quality. No such empirical pattern can be inferred from the current illustrative figures.",
    "Practical consequences depend on the role of the missed expression. An inserted word might name an action, object, or entity, but downstream task failure should not be claimed unless it is measured. The discussion will be updated when approved results and actual paired examples are available.",
  ],
  limitations: [
    "Recording design: human-read speech does not represent all spontaneous code-switching. Matching the target and speaker does not isolate every acoustic or linguistic mechanism.",
    "Statistical scope: counts, language pairs, and speaker diversity remain unconfirmed. Pair-level uncertainty should not be mistaken for population-level evidence across multilingual speakers.",
    "Grading: accepted variants can be incomplete, predicted matches can be ambiguous, and context-only error depends on alignment and boundary rules.",
    "Model settings: prompting and language-selection differences limit direct comparisons unless configurations are recorded and analyzed separately.",
    "Ethics and release: actual consent procedures, external processing, storage, review status, and public audio permissions still need documentation. This website does not claim that a releasable dataset already exists.",
  ],
  conclusion:
    "This study is designed to ask whether the same lexical target survives a change from monolingual to English-dominant speech, and whether accurate context can coexist with a missed target. The evaluation should make that distinction visible rather than reduce it to a single score. An empirical answer remains pending the completed recordings, reviewed scoring rules, and measured exports.",
  references: [
    {
      label:
        "Ugan et al. (2025). PIER: A Novel Metric for Evaluating What Matters in Code-Switching.",
      url: "https://arxiv.org/abs/2501.09512",
    },
    {
      label:
        "Lovenia et al. (2022). ASCEND: A Spontaneous Chinese-English Dataset for Code-switching in Multi-turn Conversation.",
      url: "https://aclanthology.org/2022.lrec-1.788/",
    },
    {
      label:
        "Hamed et al. (2022). Benchmarking Evaluation Metrics for Code-Switching Automatic Speech Recognition.",
      url: "https://arxiv.org/abs/2211.16319",
    },
  ],
};
