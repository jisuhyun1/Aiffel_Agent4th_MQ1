import type { UploadedImage } from '../middleware/upload.js'
import type { AiProvider } from './provider.js'

// API 키 없이 전체 흐름을 개발하기 위한 가짜 AI.
// - 고정된 예시 결과를 delayMs 후 돌려준다.
// - 파일명에 "fail"이 들어간 사진이 있으면 그 사진을 top_and_bottom 으로 판정한 인식 실패 결과를 돌려준다.
export function createMockProvider(options: { delayMs?: number } = {}): AiProvider {
  const delayMs = options.delayMs ?? 1000

  return {
    name: 'mock',
    async analyzeOutfit(images: UploadedImage[]) {
      if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs))

      const failed = images.map((img) => img.originalName.toLowerCase().includes('fail'))
      const sampleItems = ['크롭 니트 가디건', '연청 와이드 데님', '블랙 플리츠 스커트', '베이지 슬랙스']

      if (failed.some(Boolean)) {
        return {
          recognized: false,
          image_checks: images.map((_, i) => ({
            index: i,
            status: failed[i] ? 'top_and_bottom' : 'ok',
            item: failed[i] ? null : sampleItems[i],
          })),
          score: null,
          sub_scores: null,
          summary: null,
          good_points: null,
          weak_points: null,
          best_combination: null,
          recommendations: null,
        }
      }

      const ownedIndexes = images.length > 2 ? [1, 2] : [1]
      return {
        recognized: true,
        image_checks: images.map((_, i) => ({ index: i, status: 'ok', item: sampleItems[i] })),
        score: 78,
        sub_scores: { color: 80, style: 75, balance: 78 },
        summary: '(예시 결과) 부드러운 니트와 데님이 편안하게 잘 어울리는 조합이에요.',
        good_points: ['밝은 톤끼리 맞춰 전체 색감이 차분해요.', '캐주얼한 분위기가 통일돼 있어요.'],
        weak_points: ['하의 실루엣이 넓어서 상체가 짧아 보일 수 있어요.'],
        best_combination: {
          owned_indexes: ownedIndexes,
          reason: '(예시 결과) 색 대비가 적당해서 가장 자연스러워요.',
        },
        recommendations: [
          { suggestion: '청바지 대신 베이지 와이드 슬랙스', reason: '톤이 정돈되어 더 깔끔해 보여요.' },
        ],
      }
    },
  }
}
