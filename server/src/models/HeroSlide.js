import mongoose from 'mongoose'

const heroSchema = new mongoose.Schema(
  {
    kicker: { type: String, default: '' },
    title: { type: String, default: '' },
    sub: { type: String, default: '' },
    cta: { type: String, default: '' },
    href: { type: String, default: '#new' },
    image: { type: String, required: true },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const HeroSlide = mongoose.model('HeroSlide', heroSchema)
