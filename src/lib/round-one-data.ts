import { z } from "zod";
import suppliedExport from "@/data/round1-figure-data.json";

const rate = z.number().finite().min(0).max(1);
const count = z.number().int().nonnegative();
const interval = z.tuple([rate, rate]).refine(([low, high]) => low <= high);
const differenceInterval = z
  .tuple([z.number().min(-1).max(1), z.number().min(-1).max(1)])
  .refine(([low, high]) => low <= high);
const pattern = z.enum(["1a", "1b", "2a", "2b", "3"]);
const language = z.enum(["es", "id", "ja", "ko", "zh"]);
const failureModes = z.object({
  phonetic: count,
  translated: count,
  wrong_word: count,
  partial: count,
  dropped: count,
  other: count,
  unadjudicated: count,
});
const modelResult = z
  .object({
    model: z.string().min(1),
    n: count.positive(),
    strict: rate,
    lenient: rate,
    adjudicated: rate,
    adjudicated_ci95: interval,
    mean_mer: z.number().finite().nonnegative(),
    unadjudicated: count,
  })
  .refine((row) => row.strict <= row.lenient && row.lenient <= row.adjudicated, {
    message: "Pass rates must respect strict ≤ lenient ≤ adjudicated.",
  })
  .refine(
    (row) =>
      row.adjudicated_ci95[0] <= row.adjudicated && row.adjudicated <= row.adjudicated_ci95[1],
    {
      message: "The adjudicated estimate must lie inside its confidence interval.",
    },
  );

export const roundOneSchema = z
  .object({
    leaderboard: z.array(modelResult).min(1),
    full_coverage_models: z.array(z.string()).min(1),
    by_category: z.object({
      avg_adjudicated: z.record(pattern, rate),
      pooled_ci95: z.record(pattern, interval),
    }),
    by_language: z.object({
      avg_adjudicated: z.record(language, rate),
      pooled_ci95: z.record(language, interval),
    }),
    hint_effect: z.array(
      z.object({
        model: z.string(),
        n: count.positive(),
        none: rate,
        lang: rate,
        diff: z.number().min(-1).max(1),
        diff_ci95: differenceInterval,
      }),
    ),
    tts_voice_effect: z.array(
      z.object({
        model: z.string(),
        n: count.positive(),
        elevenlabs: rate,
        openai_tts: rate,
        diff: z.number().min(-1).max(1),
        diff_ci95: differenceInterval,
      }),
    ),
    failure_modes_total_full_models: failureModes,
    case_mes: z
      .array(
        z.object({
          model: z.string(),
          text: z.string().min(1),
          pass_strict: z.boolean(),
          pass_adjudicated: z.boolean(),
          fail_label: z.string().nullable(),
          mer: z.number().finite().nonnegative(),
        }),
      )
      .min(1),
    overview: z.object({
      graded_rows: count.positive(),
      models: count.positive(),
      scripts: count.positive(),
      pooled_full: z.object({
        n: count.positive(),
        strict: rate,
        lenient: rate,
        adjudicated: rate,
        mean_mer: z.number().finite().nonnegative(),
      }),
    }),
    only_key_wrong: z.object({
      spearman_meanmer_vs_pass: z.number().min(-1).max(1),
      n_models: count.positive(),
      latin_failures: count.positive(),
      latin_failures_only_key_wrong: count,
      share: rate,
      by_category: z.record(pattern, z.tuple([count, count.positive(), rate])),
    }),
    agreement: z.object({
      sample: z.object({ n: count.positive() }),
      haiku_vs_opus: z.object({
        verdict_after_guard: z.object({
          n: count.positive(),
          agreement: rate,
          kappa: z.number().min(-1).max(1),
        }),
      }),
      human: z.object({ n: count.nullable() }),
    }),
  })
  .superRefine((data, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    const models = new Map(data.leaderboard.map((row) => [row.model, row]));
    if (models.size !== data.leaderboard.length || models.size !== data.overview.models) {
      issue("Model IDs must be unique and match the reported model count.");
    }
    if (
      new Set(data.full_coverage_models).size !== data.full_coverage_models.length ||
      data.full_coverage_models.some((id) => models.get(id)?.n !== data.overview.scripts)
    ) {
      issue("Full-coverage models must each contain every script, without duplicates.");
    }
    if (data.overview.pooled_full.n !== data.full_coverage_models.length * data.overview.scripts) {
      issue("The pooled denominator must exclude partial-coverage models.");
    }
    if (data.leaderboard.some((row) => row.n > data.overview.scripts)) {
      issue("The main-condition model denominator cannot exceed the script count.");
    }
    if (
      data.only_key_wrong.latin_failures_only_key_wrong > data.only_key_wrong.latin_failures ||
      Math.abs(
        data.only_key_wrong.share -
          data.only_key_wrong.latin_failures_only_key_wrong / data.only_key_wrong.latin_failures,
      ) > 0.0001
    ) {
      issue("The isolated-miss share must use its stated Latin-script failure denominator.");
    }
    const patternCounts = Object.values(data.only_key_wrong.by_category);
    if (
      patternCounts.reduce((sum, [n]) => sum + n, 0) !==
        data.only_key_wrong.latin_failures_only_key_wrong ||
      patternCounts.reduce((sum, [, n]) => sum + n, 0) !== data.only_key_wrong.latin_failures
    ) {
      issue("Isolated-miss pattern counts must sum to the stated totals.");
    }
    for (const [key, group] of Object.entries(data.by_category.avg_adjudicated)) {
      const ci = data.by_category.pooled_ci95[key as keyof typeof data.by_category.pooled_ci95];
      if (group < ci[0] || group > ci[1])
        issue("Pattern estimates must lie inside their intervals.");
    }
    for (const [key, group] of Object.entries(data.by_language.avg_adjudicated)) {
      const ci = data.by_language.pooled_ci95[key as keyof typeof data.by_language.pooled_ci95];
      if (group < ci[0] || group > ci[1])
        issue("Language estimates must lie inside their intervals.");
    }
    for (const row of [
      ...data.hint_effect.map((item) => ({ ...item, before: item.none, after: item.lang })),
      ...data.tts_voice_effect.map((item) => ({
        ...item,
        before: item.elevenlabs,
        after: item.openai_tts,
      })),
    ]) {
      if (
        Math.abs(row.diff - (row.after - row.before)) > 0.00011 ||
        row.diff < row.diff_ci95[0] ||
        row.diff > row.diff_ci95[1]
      ) {
        issue("Paired effects must preserve their paired denominators, differences and intervals.");
      }
    }
  });

export type RoundOneData = z.infer<typeof roundOneSchema>;
export type ModelResult = RoundOneData["leaderboard"][number];

// Invalid supplied data is unavailable, never replaced with synthetic figures.
const parsed = roundOneSchema.safeParse(suppliedExport);
export const roundOneData = parsed.success ? parsed.data : null;
export const roundOneDataError = parsed.success ? null : parsed.error.message;

export function fullCoverageResults(data: RoundOneData) {
  const cohort = new Set(data.full_coverage_models);
  return data.leaderboard.filter((row) => cohort.has(row.model));
}

export function percent(value: number, decimals = 1) {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function percentagePoints(value: number) {
  return `${value > 0 ? "+" : ""}${(value * 100).toFixed(1)} pp`;
}
