import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { Order } from '../models/Order.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body || {}
    if (!name || !email) return res.status(400).json({ error: 'name and email required' })
    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) return res.status(409).json({ error: 'email already registered' })
    const passwordHash = password ? await bcrypt.hash(password, 10) : ''
    const u = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone: phone || '',
      passwordHash,
    })
    const token = jwt.sign({ id: u._id.toString(), kind: 'user' }, process.env.JWT_SECRET, {
      expiresIn: '30d',
    })
    res.status(201).json({ token, user: { id: u._id, name: u.name, email: u.email } })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  const u = await User.findOne({ email: String(email || '').toLowerCase().trim() })
  if (!u) return res.status(401).json({ error: 'invalid credentials' })
  if (!u.passwordHash) return res.status(401).json({ error: 'set a password to log in' })
  const ok = await bcrypt.compare(password || '', u.passwordHash)
  if (!ok) return res.status(401).json({ error: 'invalid credentials' })
  u.lastLoginAt = new Date()
  await u.save()
  const token = jwt.sign({ id: u._id.toString(), kind: 'user' }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  })
  res.json({ token, user: { id: u._id, name: u.name, email: u.email } })
})

router.get('/', requireAdmin, async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(500).lean()
  const emails = users.map((u) => u.email)
  const orders = await Order.find({ email: { $in: emails } }).lean()
  const byEmail = {}
  for (const o of orders) {
    const k = (o.email || '').toLowerCase()
    if (!byEmail[k]) byEmail[k] = { count: 0, total: 0, lastAt: null }
    byEmail[k].count += 1
    byEmail[k].total += o.total || 0
    if (!byEmail[k].lastAt || new Date(o.createdAt) > byEmail[k].lastAt) {
      byEmail[k].lastAt = new Date(o.createdAt)
    }
  }
  const enriched = users.map((u) => ({
    ...u,
    orderCount: byEmail[u.email]?.count || 0,
    lifetimeValue: byEmail[u.email]?.total || 0,
    lastOrderAt: byEmail[u.email]?.lastAt || null,
  }))
  res.json(enriched)
})

router.get('/:id', requireAdmin, async (req, res) => {
  const u = await User.findById(req.params.id).select('-passwordHash').lean()
  if (!u) return res.status(404).json({ error: 'not found' })
  const orders = await Order.find({ email: u.email }).sort({ createdAt: -1 }).lean()
  const total = orders.reduce((s, o) => s + (o.total || 0), 0)
  res.json({ ...u, orders, orderCount: orders.length, lifetimeValue: total })
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const u = await User.findByIdAndDelete(req.params.id)
  if (!u) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
