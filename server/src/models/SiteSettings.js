import mongoose from 'mongoose'

const promoSchema = new mongoose.Schema(
  {
    kicker: { type: String, default: '' },
    heading: { type: String, default: '' },
    subheading: { type: String, default: '' },
    cta: { type: String, default: 'SHOP NOW' },
    href: { type: String, default: '#new' },
    image: { type: String, default: '' },
  },
  { _id: false }
)

const uspSchema = new mongoose.Schema(
  {
    icon: { type: String, default: '' },
    title: { type: String, required: true },
    body: { type: String, default: '' },
  },
  { _id: false }
)

const linkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
  },
  { _id: false }
)

const footerColumnSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    links: { type: [linkSchema], default: [] },
  },
  { _id: false }
)

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'singleton', unique: true },
    storeName: { type: String, default: 'GLIXY' },
    storeTagline: { type: String, default: 'Wear your story' },
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },

    announceText: { type: String, default: 'Free shipping on orders over ₹999 · Cash on delivery available' },
    announceActive: { type: Boolean, default: true },

    marqueeItems: {
      type: [String],
      default: ['NEW DROP EVERY FRIDAY', 'MADE IN INDIA', 'FREE SHIPPING ₹999+', '15-DAY EASY RETURNS', 'COD AVAILABLE'],
    },

    promo: {
      type: promoSchema,
      default: () => ({
        kicker: 'LIMITED DROP',
        heading: 'Cop the new capsule.',
        subheading: 'Heavyweight cotton, screen-printed in Mumbai. While stocks last.',
        cta: 'SHOP THE DROP',
        href: '#new',
        image: '/products/promo.jpg',
      }),
    },

    usps: {
      type: [uspSchema],
      default: [
        { icon: 'truck', title: 'Free shipping ₹999+', body: 'Across India in 2-6 working days.' },
        { icon: 'rotate-ccw', title: '15-day returns', body: 'Free pick-up, no questions asked.' },
        { icon: 'shield-check', title: 'Secure payments', body: 'UPI, cards, COD — all accepted.' },
        { icon: 'leaf', title: 'GOTS cotton', body: 'Organic, traceable, made better.' },
      ],
    },

    footerColumns: {
      type: [footerColumnSchema],
      default: [
        { title: 'Shop', links: [{ label: 'New Arrivals', href: '#new' }, { label: 'Bestsellers', href: '#best' }, { label: 'Sale', href: '#sale' }] },
        { title: 'Help', links: [{ label: 'Shipping', href: '#shipping' }, { label: 'Returns', href: '#returns' }, { label: 'FAQs', href: '#faqs' }, { label: 'Track Order', href: '#track' }] },
        { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Careers', href: '#careers' }, { label: 'Sustainability', href: '#sustainability' }, { label: 'Contact', href: '#contact' }] },
      ],
    },

    socialLinks: {
      type: [linkSchema],
      default: [
        { label: 'Instagram', href: 'https://instagram.com/glixy' },
        { label: 'YouTube', href: 'https://youtube.com/@glixy' },
        { label: 'X', href: 'https://x.com/glixy' },
      ],
    },

    contactEmail: { type: String, default: 'hello@glixy.in' },
    contactPhone: { type: String, default: '+91 98765 43210' },
    contactAddress: { type: String, default: '4th Floor, Linking Road, Bandra West, Mumbai 400050' },

    shippingFreeOver: { type: Number, default: 999 },
    shippingFlat: { type: Number, default: 49 },
    codEnabled: { type: Boolean, default: true },
    currency: { type: String, default: '₹' },
  },
  { timestamps: true }
)

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema)

export async function getSettings() {
  let s = await SiteSettings.findOne({ key: 'singleton' })
  if (!s) s = await SiteSettings.create({ key: 'singleton' })
  return s
}
