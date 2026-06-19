import jwt from 'jsonwebtoken'

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'missing token' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (!decoded || decoded.kind !== 'admin') {
      return res.status(401).json({ error: 'invalid token' })
    }
    req.admin = decoded
    next()
  } catch {
    return res.status(401).json({ error: 'invalid token' })
  }
}

export function signAdminToken(payload) {
  return jwt.sign({ ...payload, kind: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  })
}
