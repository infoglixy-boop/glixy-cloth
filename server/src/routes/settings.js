import { Router } from 'express'
import { getSettings, SiteSettings } from '../models/SiteSettings.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  const s = await getSettings()
  res.json(s)
})

router.put('/', requireAdmin, async (req, res) => {
  try {
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'singleton' },
      { ...req.body, key: 'singleton' },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )
    res.json(updated)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

export default router
