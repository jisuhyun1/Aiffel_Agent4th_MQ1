import { createClient } from '@supabase/supabase-js'

// 프론트는 Supabase URL과 공개 키만 사용한다 (인증 전용).
// 데이터 · 사진 · AI는 모두 백엔드(api.ts)를 거친다.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!url || !anonKey) {
  throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 환경변수가 없습니다. front/.env 를 확인하세요.')
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true, // 새로고침해도 로그인 유지 (localStorage)
    autoRefreshToken: true,
  },
})
