import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PASSWORD_RULES, emailError, missingPasswordRules, normalizeEmail } from '../lib/validation'

export default function Signup() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return
    setInfo(null)

    const cleanEmail = normalizeEmail(email)
    const emailMsg = emailError(cleanEmail)
    if (emailMsg) return setError(emailMsg)
    if (!password) return setError('비밀번호를 입력하세요.')
    const missing = missingPasswordRules(password)
    if (missing.length > 0) return setError(`비밀번호 규칙을 지켜 주세요: ${missing.join(', ')}`)
    if (password !== confirm) return setError('비밀번호가 일치하지 않습니다.')

    inFlight.current = true
    setBusy(true)
    setError(null)
    const { data, error: authError } = await supabase.auth.signUp({ email: cleanEmail, password })
    inFlight.current = false
    setBusy(false)

    if (authError) {
      if (authError.code === 'user_already_exists' || authError.code === 'email_exists') {
        setError('가입할 수 없는 이메일입니다. 이미 가입했다면 로그인해 주세요.')
      } else if (authError.code === 'weak_password') {
        setError('비밀번호가 규칙에 맞지 않습니다. 8자 이상, 영문 대문자 · 소문자 · 숫자를 포함해 주세요.')
      } else if (authError.code === 'email_address_invalid' || authError.code === 'validation_failed') {
        setError('사용할 수 없는 이메일입니다. 다른 이메일을 입력해 주세요.')
      } else {
        setError('가입하지 못했습니다. 잠시 후 다시 시도해 주세요.')
      }
      return
    }

    if (data.session) {
      navigate('/analyze', { replace: true }) // 이메일 확인 꺼짐 → 바로 로그인 상태
    } else {
      // 이메일 확인이 켜져 있거나, 이미 가입된 이메일인 경우(Supabase가 구분하지 않음)
      setInfo('가입 요청을 받았습니다. 로그인해 주세요. 이미 가입했다면 기존 비밀번호로 로그인하세요.')
    }
  }

  return (
    <div className="auth-page">
      <h1>회원가입</h1>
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <ul className="rules small">
          {PASSWORD_RULES.map((r) => (
            <li key={r.id} className={r.test(password) ? 'ok' : ''}>
              {r.test(password) ? '✓' : '·'} {r.label}
            </li>
          ))}
        </ul>
        <label>
          비밀번호 확인
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {info && <p className="info">{info}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? '가입 중…' : '가입하기'}
        </button>
      </form>
      <p className="center small">
        이미 계정이 있나요? <Link to="/login">로그인</Link>
      </p>
    </div>
  )
}
