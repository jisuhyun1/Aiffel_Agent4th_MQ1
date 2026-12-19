import { z } from 'zod'

// AI 응답 형식 (기술명세서 7.1). 사진 순서: 0 = 사고 싶은 옷, 1~3 = 가진 옷.

export const imageStatusSchema = z.enum(['ok', 'not_clothing', 'top_and_bottom', 'multiple_items', 'unclear'])
export type ImageStatus = z.infer<typeof imageStatusSchema>

const score = z.number().int().min(0).max(100)
const text = z.string().trim().min(1).max(500)

export const imageCheckSchema = z.strictObject({
  index: z.number().int().min(0).max(3),
  status: imageStatusSchema,
  item: z.string().trim().max(100).nullable(),
})

export const analysisResultSchema = z.strictObject({
  recognized: z.boolean(),
  image_checks: z.array(imageCheckSchema).min(2).max(4),
  score: score.nullable(),
  sub_scores: z.strictObject({ color: score, style: score, balance: score }).nullable(),
  summary: text.nullable(),
  good_points: z.array(text).min(1).max(5).nullable(),
  weak_points: z.array(text).min(1).max(5).nullable(),
  best_combination: z
    .strictObject({
      owned_indexes: z.array(z.number().int().min(1).max(3)).min(1).max(3),
      reason: text,
    })
    .nullable(),
  recommendations: z
    .array(z.strictObject({ suggestion: text, reason: text }))
    .min(1)
    .max(5)
    .nullable(),
})

export type AnalysisResult = z.infer<typeof analysisResultSchema>

export class AiResponseError extends Error {}

const EVAL_FIELDS = [
  'score',
  'sub_scores',
  'summary',
  'good_points',
  'weak_points',
  'best_combination',
  'recommendations',
] as const

/**
 * AI 응답을 스키마로 검사하고 한 번 더 확인한다.
 * - 사진 검사(image_checks)가 사진 수·순서와 맞아야 한다.
 * - ok가 아닌 사진이 하나라도 있으면 recognized=false, 평가 필드는 모두 null로 버린다.
 * - 모두 ok면 평가 필드가 모두 있어야 하고, 최적 조합은 실제 올린 가진 옷 번호만 가리켜야 한다.
 * 맞지 않으면 AiResponseError.
 */
export function validateAnalysisResult(raw: unknown, imageCount: number): AnalysisResult {
  const parsed = analysisResultSchema.safeParse(raw)
  if (!parsed.success) throw new AiResponseError(`schema mismatch: ${parsed.error.issues.length} issues`)
  const r = parsed.data

  const checks = [...r.image_checks].sort((a, b) => a.index - b.index)
  if (checks.length !== imageCount || checks.some((c, i) => c.index !== i)) {
    throw new AiResponseError('image_checks do not match images')
  }

  const allOk = checks.every((c) => c.status === 'ok')
  if (!allOk) {
    return {
      recognized: false,
      image_checks: checks.map((c) => (c.status === 'ok' ? c : { ...c, item: null })),
      score: null,
      sub_scores: null,
      summary: null,
      good_points: null,
      weak_points: null,
      best_combination: null,
      recommendations: null,
    }
  }

  if (!r.recognized || EVAL_FIELDS.some((k) => r[k] === null)) {
    throw new AiResponseError('recognized result is missing evaluation fields')
  }
  const owned = r.best_combination!.owned_indexes
  if (owned.some((i) => i >= imageCount) || new Set(owned).size !== owned.length) {
    throw new AiResponseError('best_combination points to missing images')
  }
  return { ...r, image_checks: checks }
}
