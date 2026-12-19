import { Router } from 'express'
import { getAuth } from '../middleware/auth.js'

/** GET /api/me → { userId, email, remainingAnalyses } (횟수를 차감하지 않음) */
export function meRouter(options: { dailyLimit: number }) {
  const router = Router()
  router.get('/me', async (req, res) => {
    const { user, userData } = getAuth(req)
    const used = await userData.countRecentAnalyses()
    res.json({
      userId: user.id,
      email: user.email,
      remainingAnalyses: Math.max(0, options.dailyLimit - used),
    })
  })
  return router
}
