import { Router } from 'express'
import { Subscriber } from '../models/Subscriber.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/', async (req, res) => {
  try {
    const { email, source } = req.body || {}
    if (!email) return res.status(400).json({ error: 'email required' })
    const sub = await Subscriber.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      { email: email.toLowerCase().trim(), source: source || 'footer', active: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
    res.status(201).json({ ok: true, id: sub._id })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.get('/', requireAdmin, async (_req, res) => {
  const items = await Subscriber.find().sort({ createdAt: -1 }).limit(1000).lean()
  res.json(items)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const s = await Subscriber.findByIdAndDelete(req.params.id)
  if (!s) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
