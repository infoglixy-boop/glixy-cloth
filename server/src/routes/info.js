import { Router } from 'express'
import { InfoPage } from '../models/InfoPage.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (_req, res) => {
  const items = await InfoPage.find().lean()
  const map = {}
  for (const p of items) map[p.key] = p
  res.json(map)
})

router.get('/:key', async (req, res) => {
  const p = await InfoPage.findOne({ key: req.params.key }).lean()
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json(p)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const p = await InfoPage.create(req.body)
    res.status(201).json(p)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const p = await InfoPage.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json(p)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const p = await InfoPage.findByIdAndDelete(req.params.id)
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
