import { Router } from 'express'
import { ContactMessage } from '../models/ContactMessage.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body || {}
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email, message required' })
    }
    const m = await ContactMessage.create({ name, email, phone, subject, message })
    res.status(201).json({ ok: true, id: m._id })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.get('/', requireAdmin, async (_req, res) => {
  const items = await ContactMessage.find().sort({ createdAt: -1 }).limit(500).lean()
  res.json(items)
})

router.patch('/:id', requireAdmin, async (req, res) => {
  const m = await ContactMessage.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!m) return res.status(404).json({ error: 'not found' })
  res.json(m)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const m = await ContactMessage.findByIdAndDelete(req.params.id)
  if (!m) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
