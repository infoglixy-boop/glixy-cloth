import { Router } from 'express'
import { LookbookItem } from '../models/LookbookItem.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  const items = await LookbookItem.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.get('/all', requireAdmin, async (_req, res) => {
  const items = await LookbookItem.find().sort({ order: 1, createdAt: 1 }).lean()
  res.json(items)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const l = await LookbookItem.create(req.body)
    res.status(201).json(l)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const l = await LookbookItem.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!l) return res.status(404).json({ error: 'not found' })
  res.json(l)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const l = await LookbookItem.findByIdAndDelete(req.params.id)
  if (!l) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
