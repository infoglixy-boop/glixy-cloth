import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { AdminUser } from '../models/AdminUser.js'
import { Product } from '../models/Product.js'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'
import { Subscriber } from '../models/Subscriber.js'
import { ContactMessage } from '../models/ContactMessage.js'
import { requireAdmin, signAdminToken } from '../middleware/auth.js'

const router = Router()

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const admin = await AdminUser.findOne({ email: String(email).toLowerCase().trim() })
  if (!admin) return res.status(401).json({ error: 'invalid credentials' })
  const ok = await bcrypt.compare(password, admin.passwordHash)
  if (!ok) return res.status(401).json({ error: 'invalid credentials' })
  admin.lastLoginAt = new Date()
  await admin.save()
  const token = signAdminToken({ id: admin._id.toString(), email: admin.email, role: admin.role })
  res.json({ token, admin: { id: admin._id, email: admin.email, name: admin.name, role: admin.role } })
})

router.get('/me', requireAdmin, async (req, res) => {
  const admin = await AdminUser.findById(req.admin.id).lean()
  if (!admin) return res.status(404).json({ error: 'not found' })
  res.json({ id: admin._id, email: admin.email, name: admin.name, role: admin.role })
})

router.get('/stats', requireAdmin, async (_req, res) => {
  const [products, orders, users, subs, msgs, recentOrders, revenueAgg] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments(),
    Subscriber.countDocuments(),
    ContactMessage.countDocuments({ status: 'new' }),
    Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
  ])
  res.json({
    products,
    orders,
    users,
    subscribers: subs,
    newMessages: msgs,
    revenue: revenueAgg[0]?.total || 0,
    recentOrders,
  })
})

router.post('/change-password', requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'new password must be at least 6 chars' })
  }
  const admin = await AdminUser.findById(req.admin.id)
  if (!admin) return res.status(404).json({ error: 'not found' })
  const ok = await bcrypt.compare(currentPassword || '', admin.passwordHash)
  if (!ok) return res.status(401).json({ error: 'current password incorrect' })
  admin.passwordHash = await bcrypt.hash(newPassword, 10)
  await admin.save()
  res.json({ ok: true })
})

export default router
