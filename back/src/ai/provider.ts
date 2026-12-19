import type { UploadedImage } from '../middleware/upload.js'

// AI 공급자 공통 인터페이스 (기술명세서 7.2). 결과는 검사 전 원본(unknown)으로 돌려주고,
// 라우트에서 validateAnalysisResult로 검사한다.
export interface AiProvider {
  readonly name: string
  analyzeOutfit(images: UploadedImage[]): Promise<unknown>
}
