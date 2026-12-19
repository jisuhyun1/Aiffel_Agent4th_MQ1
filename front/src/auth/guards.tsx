import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './authContext'

function Loading() {
  return <p className="center muted">확인 중…</p>
}

/** 로그인해야 들어갈 수 있는 화면. 로그인 안 했으면 /login 으로 보내고, 원래 가려던 주소를 기억한다. */
export function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

/** 로그인 · 회원가입 화면. 이미 로그인했으면 메인으로 보낸다. */
export function RedirectIfAuthed() {
  const { session, loading } = useAuth()
  if (loading) return <Loading />
  if (session) return <Navigate to="/analyze" replace />
  return <Outlet />
}
