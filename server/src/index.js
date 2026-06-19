import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import bcrypt from 'bcryptjs'
import path from 'node:path'

import { connectDB } from './db.js'
import { AdminUser } from './models/AdminUser.js'
import { getSettings } from './models/SiteSettings.js'

import adminRoutes from './routes/admin.js'
import productRoutes from './routes/products.js'
import categoryRoutes from './routes/categories.js'
import heroRoutes from './routes/hero.js'
import lookbookRoutes from './routes/lookbook.js'
import infoRoutes from './routes/info.js'
import orderRoutes from './routes/orders.js'
import userRoutes from './routes/users.js'
import newsletterRoutes from './routes/newsletter.js'
import contactRoutes from './routes/contact.js'
import uploadRoutes from './routes/upload.js'
import settingsRoutes from './routes/settings.js'
import couponRoutes from './routes/coupons.js'
import analyticsRoutes from './routes/analytics.js'

const app = express()

app.use(
  cors({
    origin: (origin, cb) => cb(null, true),
    credentials: true,
  })
)
app.use(express.json({ limit: '5mb' }))
app.use(morgan('dev'))

app.use('/uploads', express.static(path.resolve('uploads')))

app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }))

app.use('/api/admin', adminRoutes)
app.use('/api/admin/upload', uploadRoutes)
app.use('/api/admin/analytics', analyticsRoutes)
app.use('/api/products', productRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/hero', heroRoutes)
app.use('/api/lookbook', lookbookRoutes)
app.use('/api/info', infoRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/users', userRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/coupons', couponRoutes)

app.use((err, _req, res, _next) => {
  console.error('[err]', err)
  res.status(500).json({ error: err.message || 'server error' })
})

async function ensureBootstrapAdmin() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || '').toLowerCase().trim()
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD
  if (!email || !password) return
  const existing = await AdminUser.findOne({ email })
  if (existing) return
  const passwordHash = await bcrypt.hash(password, 10)
  await AdminUser.create({ email, name: 'Admin', passwordHash, role: 'superadmin' })
  console.log(`[bootstrap] created admin ${email}`)
}

const PORT = process.env.PORT || 4000

async function start() {
  await connectDB(process.env.MONGODB_URI)
  await ensureBootstrapAdmin()
  await getSettings()
  app.listen(PORT, () => console.log(`[api] listening on ${PORT}`))
}

start().catch((e) => {
  console.error('[fatal]', e)
  process.exit(1)
})
