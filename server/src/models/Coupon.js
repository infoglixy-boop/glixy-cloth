import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    type: { type: String, enum: ['percent', 'flat'], default: 'percent' },
    value: { type: Number, required: true },
    minOrder: { type: Number, default: 0 },
    maxDiscount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

couponSchema.methods.computeDiscount = function (subtotal) {
  if (!this.active) return { ok: false, reason: 'inactive' }
  if (this.expiresAt && new Date(this.expiresAt) < new Date()) return { ok: false, reason: 'expired' }
  if (this.usageLimit > 0 && this.used >= this.usageLimit) return { ok: false, reason: 'limit reached' }
  if (subtotal < this.minOrder) return { ok: false, reason: `min order ₹${this.minOrder}` }
  let discount = this.type === 'percent' ? Math.round((subtotal * this.value) / 100) : this.value
  if (this.maxDiscount > 0 && discount > this.maxDiscount) discount = this.maxDiscount
  if (discount > subtotal) discount = subtotal
  return { ok: true, discount }
}

export const Coupon = mongoose.model('Coupon', couponSchema)
