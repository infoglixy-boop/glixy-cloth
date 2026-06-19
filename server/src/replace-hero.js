import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './db.js'
import { HeroSlide } from './models/HeroSlide.js'

const SLIDES = [
  { kicker: '', title: '', sub: '', cta: '', href: '#shirts',     image: '/products/362e0880-0063-4ea2-af01-033cb7985185.png', order: 1, active: true },
  { kicker: '', title: '', sub: '', cta: '', href: '#tees',       image: '/products/71fcb5dd-802c-4fed-9b4f-41828fdac28b.png', order: 2, active: true },
  { kicker: '', title: '', sub: '', cta: '', href: '#new',        image: '/products/eb4e9cac-b250-4e9e-85c0-7c23af0dadcc.png', order: 3, active: true },
  { kicker: '', title: '', sub: '', cta: '', href: '#bottomwear', image: '/products/153bfe28-225b-4c6f-a361-8cd33bca6216.png', order: 4, active: true },
  { kicker: '', title: '', sub: '', cta: '', href: '#new',        image: '/products/e747c1ab-fe69-421e-bc03-f1ac0015570d.png', order: 5, active: true },
]

async function main() {
  await connectDB(process.env.MONGODB_URI)
  await HeroSlide.deleteMany({})
  await HeroSlide.insertMany(SLIDES)
  const count = await HeroSlide.countDocuments()
  console.log(`[hero] replaced — ${count} slides now in DB`)
  await mongoose.disconnect()
}

main().catch((e) => {
  console.error('[hero:fatal]', e)
  process.exit(1)
})
