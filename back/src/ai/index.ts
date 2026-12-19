import type { AppConfig } from '../config.js'
import { createMockProvider } from './mock.js'
import type { AiProvider } from './provider.js'

export type { AiProvider } from './provider.js'

export function createAiProvider(config: AppConfig): AiProvider {
  if (config.aiProvider === 'mock') return createMockProvider()
  // gemini 구현은 WU-04에서 추가한다.
  throw new Error('AI_PROVIDER=gemini 는 아직 구현되지 않았습니다 (WU-04).')
}
