import { Router } from 'express'
import { HeroSlide } from '../models/HeroSlide.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  const items = await HeroSlide.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.get('/all', requireAdmin, async (_req, res) => {
  const items = await HeroSlide.find().sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const h = await HeroSlide.create(req.body)
    res.status(201).json(h)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const h = await HeroSlide.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!h) return res.status(404).json({ error: 'not found' })
  res.json(h)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const h = await HeroSlide.findByIdAndDelete(req.params.id)
  if (!h) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
