import { Router } from 'express'
import { Coupon } from '../models/Coupon.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/validate', async (req, res) => {
  const { code, subtotal } = req.body || {}
  if (!code) return res.status(400).json({ error: 'code required' })
  const c = await Coupon.findOne({ code: String(code).toUpperCase().trim() })
  if (!c) return res.status(404).json({ error: 'invalid code' })
  const r = c.computeDiscount(Number(subtotal) || 0)
  if (!r.ok) return res.status(400).json({ error: r.reason })
  res.json({
    ok: true,
    code: c.code,
    discount: r.discount,
    description: c.description,
    type: c.type,
    value: c.value,
  })
})

router.get('/', requireAdmin, async (_req, res) => {
  const items = await Coupon.find().sort({ createdAt: -1 }).lean()
  res.json(items)
})

router.post('/', requireAdmin, async (req, res) => {
  try {
    const c = await Coupon.create({ ...req.body, code: String(req.body.code || '').toUpperCase().trim() })
    res.status(201).json(c)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', requireAdmin, async (req, res) => {
  const body = { ...req.body }
  if (body.code) body.code = String(body.code).toUpperCase().trim()
  const c = await Coupon.findByIdAndUpdate(req.params.id, body, { new: true })
  if (!c) return res.status(404).json({ error: 'not found' })
  res.json(c)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const c = await Coupon.findByIdAndDelete(req.params.id)
  if (!c) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
