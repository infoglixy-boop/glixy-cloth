import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

const uploadDir = path.resolve('uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-z0-9.\-_]+/gi, '_').toLowerCase()
    const stamp = Date.now().toString(36)
    const rand = Math.random().toString(36).slice(2, 6)
    cb(null, `${stamp}-${rand}-${safe}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\//.test(file.mimetype)) {
      return cb(new Error('Only image files allowed'))
    }
    cb(null, true)
  },
})

router.post('/', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'no file' })
  res.status(201).json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname, size: req.file.size })
})

router.get('/', requireAdmin, (_req, res) => {
  const files = fs.readdirSync(uploadDir)
    .filter((f) => !f.startsWith('.'))
    .map((f) => {
      const st = fs.statSync(path.join(uploadDir, f))
      return { url: `/uploads/${f}`, name: f, size: st.size, mtime: st.mtimeMs }
    })
    .sort((a, b) => b.mtime - a.mtime)
  res.json(files)
})

router.delete('/:name', requireAdmin, (req, res) => {
  const name = path.basename(req.params.name)
  const file = path.join(uploadDir, name)
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'not found' })
  fs.unlinkSync(file)
  res.json({ ok: true })
})

export default router
