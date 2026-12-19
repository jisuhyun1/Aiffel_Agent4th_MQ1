import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../lib/httpError.js'
import type { AuthUser, UserData, UserDataFactory } from '../lib/userData.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser
      userData?: UserData
    }
  }
}

const BEARER = /^Bearer ([A-Za-z0-9._~+/=-]{10,4096})$/

/**
 * Authorization: Bearer <JWT> 를 Supabase getUser로 검증한다.
 * 통과하면 req.user(사용자)와 req.userData(사용자 전용 Supabase 접근)를 붙인다. 실패하면 401.
 */
export function requireAuth(userDataFactory: UserDataFactory) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const match = BEARER.exec(req.get('authorization') ?? '')
      if (!match) throw new HttpError(401, '로그인이 필요합니다.')
      const token = match[1]!
      const userData = userDataFactory(token)
      const user = await userData.getUser()
      if (!user) throw new HttpError(401, '로그인이 만료되었습니다. 다시 로그인해 주세요.')
      req.user = user
      req.userData = userData
      next()
    } catch (err) {
      next(err)
    }
  }
}

/** requireAuth 뒤에서만 쓴다. */
export function getAuth(req: Request): { user: AuthUser; userData: UserData } {
  if (!req.user || !req.userData) throw new HttpError(401, '로그인이 필요합니다.')
  return { user: req.user, userData: req.userData }
}
