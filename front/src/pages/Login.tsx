import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { emailError, normalizeEmail } from '../lib/validation'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false) // 버튼 연타 시 요청 1번만

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return

    const cleanEmail = normalizeEmail(email)
    const emailMsg = emailError(cleanEmail)
    if (emailMsg) return setError(emailMsg)
    if (!password) return setError('비밀번호를 입력하세요.')

    inFlight.current = true
    setBusy(true)
    setError(null)
    const { error: authError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
    inFlight.current = false
    setBusy(false)

    if (authError) {
      // 이메일 · 비밀번호 중 어느 쪽이 틀렸는지 알려주지 않는다.
      setError(
        authError.status === 400 || authError.code === 'invalid_credentials'
          ? '이메일 또는 비밀번호가 올바르지 않습니다.'
          : '로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      )
      return
    }
    navigate(from && from.startsWith('/') && !from.startsWith('//') ? from : '/analyze', { replace: true })
  }

  return (
    <div className="auth-page">
      <h1>로그인</h1>
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <label>
          이메일
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </label>
        <label>
          비밀번호
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? '로그인 중…' : '로그인'}
        </button>
      </form>
      <p className="center small">
        계정이 없나요? <Link to="/signup">회원가입</Link>
      </p>
    </div>
  )
}
