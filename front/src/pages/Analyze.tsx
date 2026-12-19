import { useEffect, useState } from 'react'
import { ApiError, apiFetch } from '../lib/api'

// WU-02: 백엔드 로그인 연동 확인용으로 /api/me 결과(이메일 · 남은 분석 횟수)만 표시한다.
// 사진 업로드 화면은 WU-03에서 구현한다.

interface Me {
  userId: string
  email: string | null
  remainingAnalyses: number
}

export default function Analyze() {
  const [me, setMe] = useState<Me | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    apiFetch<Me>('/api/me', { signal: controller.signal })
      .then(setMe)
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setError(e instanceof ApiError ? e.message : '요청을 처리하지 못했습니다.')
      })
    return () => controller.abort()
  }, [])

  return (
    <section>
      <h1>새 분석</h1>
      {me && (
        <p>
          {me.email} · 오늘 남은 분석 <strong>{me.remainingAnalyses}</strong>회
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {!me && !error && <p className="muted">불러오는 중…</p>}
      <p className="muted">사진 올리기 화면은 준비 중입니다.</p>
    </section>
  )
}
