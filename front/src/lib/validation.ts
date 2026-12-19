// 가입 · 로그인 입력 사전 검사. 서버(Supabase Auth)에도 같은 비밀번호 정책을 설정한다.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(raw: string): string {
  return raw.trim()
}

export function emailError(email: string): string | null {
  if (!email) return '이메일을 입력하세요.'
  if (!EMAIL_RE.test(email)) return '이메일 형식이 올바르지 않습니다. (예: name@example.com)'
  return null
}

export const PASSWORD_RULES = [
  { id: 'length', label: '8자 이상', test: (p: string) => p.length >= 8 },
  { id: 'lower', label: '영문 소문자 포함', test: (p: string) => /[a-z]/.test(p) },
  { id: 'upper', label: '영문 대문자 포함', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'digit', label: '숫자 포함', test: (p: string) => /[0-9]/.test(p) },
] as const

/** 빠진 규칙 이름 목록 (모두 지켰으면 빈 배열) */
export function missingPasswordRules(password: string): string[] {
  return PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label)
}
