import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createMockProvider } from '../src/ai/mock.js'
import type { AiProvider } from '../src/ai/provider.js'
import { createApp } from '../src/app.js'
import type { AppConfig } from '../src/config.js'
import type { UserData, UserDataFactory } from '../src/lib/userData.js'

export const ORIGIN = 'http://localhost:5173'
export const VALID_TOKEN = 'valid.test.token-for-user-a'
export const USER = { id: '11111111-1111-4111-8111-111111111111', email: 'a@example.com' }

export function fixture(name: string): Buffer {
  return readFileSync(fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url)))
}

export const testConfig: AppConfig = {
  port: 0,
  frontendOrigin: ORIGIN,
  supabaseUrl: 'https://example.supabase.co',
  supabaseAnonKey: 'sb_publishable_test_key_not_real',
  aiProvider: 'mock',
  dailyAnalysisLimit: 10,
}

/** Supabase 대신 쓰는 가짜. 하루 횟수는 메모리에서 센다 (DB 함수와 같은 규칙). */
export function createFakeSupabase(options: { used?: number; limitOverride?: number } = {}) {
  const state = { used: options.used ?? 0, consumeCalls: 0 }
  const factory: UserDataFactory = (token) => {
    const data: UserData = {
      async getUser() {
        return token === VALID_TOKEN ? { ...USER } : null
      },
      async consumeAnalysisQuota(limit) {
        state.consumeCalls++
        if (state.used >= limit) return -1
        state.used++
        return limit - state.used
      },
      async countRecentAnalyses() {
        return state.used
      },
    }
    return data
  }
  return { factory, state }
}

export function buildApp(opts: { used?: number; ai?: AiProvider } = {}) {
  const fake = createFakeSupabase({ used: opts.used })
  const ai = opts.ai ?? createMockProvider({ delayMs: 0 })
  const app = createApp({ config: testConfig, userDataFactory: fake.factory, ai })
  return { app, fake }
}
