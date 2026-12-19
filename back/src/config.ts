import { z } from 'zod'

// 환경변수를 읽고 검사한다. 필수 값이 없거나 형식이 틀리면 예외를 던져 서버가 시작되지 않게 한다.
// 비밀 값(키)은 오류 메시지에 절대 넣지 않는다 (변수 이름만 알려 준다).

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v)

const envSchema = z
  .object({
    PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(8000)),
    FRONTEND_ORIGIN: z.preprocess(emptyToUndefined, z.url()),
    SUPABASE_URL: z.preprocess(emptyToUndefined, z.url()),
    SUPABASE_ANON_KEY: z.preprocess(emptyToUndefined, z.string().min(20)),
    AI_PROVIDER: z.preprocess(emptyToUndefined, z.enum(['mock', 'gemini']).default('mock')),
    GEMINI_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
    GEMINI_MODEL: z.preprocess(emptyToUndefined, z.string().optional()),
    DAILY_ANALYSIS_LIMIT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(1000).default(10)),
  })
  .superRefine((env, ctx) => {
    if (env.AI_PROVIDER === 'gemini') {
      if (!env.GEMINI_API_KEY) ctx.addIssue({ code: 'custom', path: ['GEMINI_API_KEY'], message: 'required' })
      if (!env.GEMINI_MODEL) ctx.addIssue({ code: 'custom', path: ['GEMINI_MODEL'], message: 'required' })
    }
    // service_role(비밀) 키를 실수로 넣는 것을 막는다.
    if (env.SUPABASE_ANON_KEY.startsWith('sb_secret_')) {
      ctx.addIssue({ code: 'custom', path: ['SUPABASE_ANON_KEY'], message: 'secret key is not allowed' })
    }
  })

export interface AppConfig {
  port: number
  frontendOrigin: string
  supabaseUrl: string
  supabaseAnonKey: string
  aiProvider: 'mock' | 'gemini'
  geminiApiKey?: string
  geminiModel?: string
  dailyAnalysisLimit: number
}

export class ConfigError extends Error {}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env)
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '?')))]
    throw new ConfigError(`환경변수가 없거나 형식이 틀렸습니다: ${names.join(', ')} (back/.env.example 참고)`)
  }
  const e = parsed.data
  return {
    port: e.PORT,
    frontendOrigin: e.FRONTEND_ORIGIN.replace(/\/+$/, ''),
    supabaseUrl: e.SUPABASE_URL,
    supabaseAnonKey: e.SUPABASE_ANON_KEY,
    aiProvider: e.AI_PROVIDER,
    geminiApiKey: e.GEMINI_API_KEY,
    geminiModel: e.GEMINI_MODEL,
    dailyAnalysisLimit: e.DAILY_ANALYSIS_LIMIT,
  }
}
