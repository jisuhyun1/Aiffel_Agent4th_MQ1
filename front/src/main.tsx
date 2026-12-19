import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RedirectIfAuthed, RequireAuth } from './auth/guards'
import Layout from './components/Layout'
import './index.css'
import Analyze from './pages/Analyze'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Result from './pages/Result'
import SavedDetail from './pages/SavedDetail'
import SavedList from './pages/SavedList'
import Signup from './pages/Signup'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<RedirectIfAuthed />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/analyze" replace />} />
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/result" element={<Result />} />
              <Route path="/saved" element={<SavedList />} />
              <Route path="/saved/:id" element={<SavedDetail />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
