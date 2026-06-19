import { Router } from 'express'
import { Category } from '../models/Category.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  const items = await Category.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.get('/all', requireAdmin, async (_req, res) => {
  const items = await Category.find().sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const c = await Category.create(req.body)
    res.status(201).json(c)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const c = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!c) return res.status(404).json({ error: 'not found' })
  res.json(c)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const c = await Category.findByIdAndDelete(req.params.id)
  if (!c) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
