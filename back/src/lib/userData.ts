import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 요청한 사용자 전용 데이터 접근 객체.
// 사용자 토큰을 Authorization 헤더로 붙인 Supabase 클라이언트를 요청마다 만든다 → DB·Storage에 RLS가 그대로 적용된다.
// service_role 키는 쓰지 않는다. 테스트에서는 이 인터페이스를 가짜로 바꿔 끼운다.

export interface AuthUser {
  id: string
  email: string | null
}

export interface UserData {
  /** 토큰을 검증하고 사용자를 돌려준다. 잘못된 토큰이면 null. Supabase 연결 오류면 예외. */
  getUser(): Promise<AuthUser | null>
  /** 하루 분석 횟수 1회 차감. 남은 횟수(차감 후), 한도 초과면 -1. */
  consumeAnalysisQuota(limit: number): Promise<number>
  /** 최근 24시간 분석 횟수 (차감하지 않음). */
  countRecentAnalyses(): Promise<number>
}

export type UserDataFactory = (accessToken: string) => UserData

export class UpstreamError extends Error {}

export function createSupabaseUserDataFactory(supabaseUrl: string, anonKey: string): UserDataFactory {
  return (accessToken: string) => {
    const client: SupabaseClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })

    return {
      async getUser() {
        const { data, error } = await client.auth.getUser(accessToken)
        if (error) {
          // 네트워크·서버 오류는 401이 아니라 서버 오류로 처리한다.
          if (error.name === 'AuthRetryableFetchError' || (typeof error.status === 'number' && error.status >= 500)) {
            throw new UpstreamError(`supabase auth error: ${error.name} ${error.status ?? ''}`)
          }
          return null
        }
        if (!data.user) return null
        return { id: data.user.id, email: data.user.email ?? null }
      },

      async consumeAnalysisQuota(limit: number) {
        const { data, error } = await client.rpc('consume_analysis_quota', { p_limit: limit })
        if (error || typeof data !== 'number') {
          throw new UpstreamError(`consume_analysis_quota failed: ${error?.code ?? 'bad data'}`)
        }
        return data
      },

      async countRecentAnalyses() {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        const { count, error } = await client
          .from('ai_usage')
          .select('id', { count: 'exact', head: true })
          .gt('created_at', since)
        if (error || count === null) {
          throw new UpstreamError(`ai_usage count failed: ${error?.code ?? 'no count'}`)
        }
        return count
      },
    }
  }
}
