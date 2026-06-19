import { Router } from 'express'
import { Order } from '../models/Order.js'
import { Coupon } from '../models/Coupon.js'
import { getSettings } from '../models/SiteSettings.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

function genOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `GLX-${ts}-${rand}`
}

router.post('/', async (req, res) => {
  try {
    const body = req.body || {}
    const items = body.items || []
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)

    const settings = await getSettings()
    const shipping = subtotal >= (settings.shippingFreeOver || 999) ? 0 : settings.shippingFlat || 49

    let discount = 0
    let couponCode = ''
    if (body.couponCode) {
      const c = await Coupon.findOne({ code: String(body.couponCode).toUpperCase().trim() })
      if (c) {
        const r = c.computeDiscount(subtotal)
        if (r.ok) {
          discount = r.discount
          couponCode = c.code
          c.used += 1
          await c.save()
        }
      }
    }

    const total = Math.max(0, subtotal + shipping - discount)

    const order = await Order.create({
      orderNumber: genOrderNumber(),
      customerName: body.customerName,
      email: body.email,
      phone: body.phone || '',
      address: body.address || {},
      items,
      subtotal,
      shipping,
      discount,
      couponCode,
      total,
      paymentMethod: body.paymentMethod || 'cod',
    })
    res.status(201).json(order)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.get('/track/:orderNumber', async (req, res) => {
  const o = await Order.findOne({ orderNumber: req.params.orderNumber }).lean()
  if (!o) return res.status(404).json({ error: 'not found' })
  res.json({
    orderNumber: o.orderNumber,
    status: o.status,
    statusHistory: o.statusHistory,
    trackingNumber: o.trackingNumber,
    courier: o.courier,
    expectedDeliveryAt: o.expectedDeliveryAt,
    total: o.total,
    createdAt: o.createdAt,
    items: o.items,
  })
})

router.get('/', requireAdmin, async (req, res) => {
  const { status, q } = req.query
  const filter = {}
  if (status) filter.status = status
  if (q) {
    filter.$or = [
      { orderNumber: new RegExp(String(q), 'i') },
      { customerName: new RegExp(String(q), 'i') },
      { email: new RegExp(String(q), 'i') },
    ]
  }
  const items = await Order.find(filter).sort({ createdAt: -1 }).limit(1000).lean()
  res.json(items)
})

router.get('/:id', requireAdmin, async (req, res) => {
  const o = await Order.findById(req.params.id).lean()
  if (!o) return res.status(404).json({ error: 'not found' })
  res.json(o)
})

router.patch('/:id', requireAdmin, async (req, res) => {
  const allowed = ['trackingNumber', 'courier', 'expectedDeliveryAt', 'paid', 'paymentMethod', 'notes', 'address']
  const patch = {}
  for (const k of allowed) if (k in req.body) patch[k] = req.body[k]
  const o = await Order.findByIdAndUpdate(req.params.id, patch, { new: true })
  if (!o) return res.status(404).json({ error: 'not found' })
  res.json(o)
})

router.patch('/:id/status', requireAdmin, async (req, res) => {
  const { status, note } = req.body || {}
  const o = await Order.findById(req.params.id)
  if (!o) return res.status(404).json({ error: 'not found' })
  o.status = status
  o.statusHistory.push({ status, note: note || '', at: new Date() })
  if (status === 'delivered') o.paid = true
  await o.save()
  res.json(o)
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const o = await Order.findByIdAndDelete(req.params.id)
  if (!o) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
