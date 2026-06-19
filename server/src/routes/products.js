import { Router } from 'express'
import { Product } from '../models/Product.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.get('/', async (req, res) => {
  const { section, category, active } = req.query
  const filter = {}
  if (section) filter.section = section
  if (category) filter.category = category
  if (active !== undefined) filter.active = active === 'true'
  else filter.active = true
  const items = await Product.find(filter).sort({ createdAt: -1 }).lean()
  res.json(items)
})

router.get('/grouped', async (_req, res) => {
  const items = await Product.find({ active: true }).sort({ createdAt: -1 }).lean()
  const grouped = { new: [], best: [], sale: [] }
  for (const p of items) {
    if (grouped[p.section]) grouped[p.section].push(p)
  }
  res.json(grouped)
})

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id).lean()
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json(p)
})

router.get('/slug/:slug', async (req, res) => {
  const p = await Product.findOne({ slug: req.params.slug }).lean()
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json(p)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const p = await Product.create(req.body)
    res.status(201).json(p)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!p) return res.status(404).json({ error: 'not found' })
    res.json(p)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id)
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
