import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'
import { HttpError } from '../lib/httpError.js'

const GENERIC = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: '요청한 주소를 찾을 수 없습니다.' })
}

/** 공통 에러 처리. 사용자에게는 { error: 일반 메시지 } 만, 상세 내용은 서버 로그에만 남긴다. */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message })
    return
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? '사진은 한 장에 5MB 이하만 올릴 수 있습니다.'
        : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
          ? '사진은 사고 싶은 옷 1장, 가진 옷 1~3장만 올릴 수 있습니다.'
          : '업로드 요청이 올바르지 않습니다.'
    res.status(400).json({ error: message })
    return
  }

  // express.json / body-parser 오류 (본문이 너무 큼, JSON 형식 오류)
  const status = (err as { status?: unknown; type?: unknown })?.status
  if (status === 413) {
    res.status(413).json({ error: '요청이 너무 큽니다.' })
    return
  }
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(400).json({ error: '요청 형식이 올바르지 않습니다.' })
    return
  }

  console.error('[error]', err)
  res.status(500).json({ error: GENERIC })
}
