import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { connectDB } from './db.js'
import mongoose from 'mongoose'

import { Product } from './models/Product.js'
import { Category } from './models/Category.js'
import { HeroSlide } from './models/HeroSlide.js'
import { LookbookItem } from './models/LookbookItem.js'
import { InfoPage } from './models/InfoPage.js'
import { AdminUser } from './models/AdminUser.js'

const lastUpdated = 'Last updated: 18 June 2026'

const PRODUCTS = [
  { slug: 'n1', section: 'new', brand: 'Glixy Originals', name: 'Cosmic Drift Oversized Tee', price: 799, mrp: 1299, badge: 'NEW', seed: 'glixy1', category: 'oversized', image: '/products/n1.jpg' },
  { slug: 'n2', section: 'new', brand: 'Glixy Originals', name: 'Midnight Graphic Tee', price: 699, mrp: 1199, badge: 'NEW', seed: 'glixy2', category: 'tees', image: '/products/n2.jpg' },
  { slug: 'n3', section: 'new', brand: 'Glixy Streetwear', name: 'Neon Pulse Hoodie', price: 1499, mrp: 2499, badge: 'NEW', seed: 'glixy3', category: 'hoodies', image: '/products/n3.jpg' },
  { slug: 'n4', section: 'new', brand: 'Glixy Originals', name: 'Retro Wave Printed Shirt', price: 1099, mrp: 1799, badge: 'NEW', seed: 'glixy4', category: 'shirts', image: '/products/n4.jpg' },
  { slug: 'n5', section: 'new', brand: 'Glixy Active', name: 'Flex Tapered Joggers', price: 999, mrp: 1599, badge: 'NEW', seed: 'glixy5', category: 'joggers', image: '/products/n5.jpg' },
  { slug: 'n6', section: 'new', brand: 'Glixy Originals', name: 'Vintage Logo Oversized Tee', price: 749, mrp: 1299, badge: 'NEW', seed: 'glixy6', category: 'oversized', image: '/products/n6.jpg' },
  { slug: 'n7', section: 'new', brand: 'Glixy Streetwear', name: 'Urban Cargo Pants', price: 1299, mrp: 2199, badge: 'NEW', seed: 'glixy7', category: 'bottomwear', image: '/products/n7.jpg' },
  { slug: 'n8', section: 'new', brand: 'Glixy Originals', name: 'Sketch Art Half Sleeve Tee', price: 649, mrp: 1099, badge: 'NEW', seed: 'glixy8', category: 'tees', image: '/products/n8.jpg' },

  { slug: 'b1', section: 'best', brand: 'Glixy Originals', name: 'Classic Black Oversized Tee', price: 699, mrp: 1199, badge: 'BESTSELLER', seed: 'best1', category: 'oversized', image: '/products/b1.jpg' },
  { slug: 'b2', section: 'best', brand: 'Glixy Streetwear', name: 'Storm Grey Pullover Hoodie', price: 1399, mrp: 2299, badge: 'HOT', seed: 'best2', category: 'hoodies', image: '/products/b2.jpg' },
  { slug: 'b3', section: 'best', brand: 'Glixy Originals', name: 'Anime Hero Graphic Tee', price: 799, mrp: 1399, badge: 'BESTSELLER', seed: 'best3', category: 'tees', image: '/products/b3.jpg' },
  { slug: 'b4', section: 'best', brand: 'Glixy Active', name: 'Everyday Cotton Joggers', price: 899, mrp: 1499, badge: 'HOT', seed: 'best4', category: 'joggers', image: '/products/b4.jpg' },
  { slug: 'b5', section: 'best', brand: 'Glixy Originals', name: 'Checkered Casual Shirt', price: 1199, mrp: 1999, badge: 'BESTSELLER', seed: 'best5', category: 'shirts', image: '/products/b5.jpg' },
  { slug: 'b6', section: 'best', brand: 'Glixy Originals', name: 'Typography Oversized Tee', price: 749, mrp: 1299, badge: 'HOT', seed: 'best6', category: 'oversized', image: '/products/b6.jpg' },
  { slug: 'b7', section: 'best', brand: 'Glixy Streetwear', name: 'Faded Denim Jacket', price: 1899, mrp: 3299, badge: 'BESTSELLER', seed: 'best7', category: 'jackets', image: '/products/b7.jpg' },
  { slug: 'b8', section: 'best', brand: 'Glixy Originals', name: 'Minimal Crew Neck Tee', price: 599, mrp: 999, badge: 'HOT', seed: 'best8', category: 'tees', image: '/products/b8.jpg' },

  { slug: 's1', section: 'sale', brand: 'Glixy Originals', name: 'Galaxy Print Tee', price: 449, mrp: 1299, badge: '65% OFF', seed: 'sale1', category: 'tees', image: '/products/s1.jpg' },
  { slug: 's2', section: 'sale', brand: 'Glixy Active', name: 'Slim Fit Track Pants', price: 699, mrp: 1799, badge: '61% OFF', seed: 'sale2', category: 'bottomwear', image: '/products/s2.jpg' },
  { slug: 's3', section: 'sale', brand: 'Glixy Streetwear', name: 'Zip-Up Fleece Hoodie', price: 999, mrp: 2499, badge: '60% OFF', seed: 'sale3', category: 'hoodies', image: '/products/s3.jpg' },
  { slug: 's4', section: 'sale', brand: 'Glixy Originals', name: 'Striped Polo Tee', price: 549, mrp: 1399, badge: '61% OFF', seed: 'sale4', category: 'tees', image: '/products/s4.jpg' },
  { slug: 's5', section: 'sale', brand: 'Glixy Originals', name: 'Abstract Art Shirt', price: 799, mrp: 1899, badge: '58% OFF', seed: 'sale5', category: 'shirts', image: '/products/s5.jpg' },
  { slug: 's6', section: 'sale', brand: 'Glixy Active', name: 'Mesh Training Shorts', price: 399, mrp: 999, badge: '60% OFF', seed: 'sale6', category: 'bottomwear', image: '/products/s6.jpg' },
  { slug: 's7', section: 'sale', brand: 'Glixy Originals', name: 'Camo Oversized Tee', price: 549, mrp: 1399, badge: '61% OFF', seed: 'sale7', category: 'oversized', image: '/products/s7.jpg' },
  { slug: 's8', section: 'sale', brand: 'Glixy Streetwear', name: 'Distressed Jeans', price: 1199, mrp: 2999, badge: '60% OFF', seed: 'sale8', category: 'bottomwear', image: '/products/s8.jpg' },
]

const CATEGORIES = [
  { key: 'tees', label: 'T-Shirts', count: '120+ styles', image: '/products/cat-tees.jpg', order: 1 },
  { key: 'oversized', label: 'Oversized', count: '80+ styles', image: '/products/cat-oversized.jpg', order: 2 },
  { key: 'shirts', label: 'Shirts', count: '60+ styles', image: '/products/cat-shirts.jpg', order: 3 },
  { key: 'hoodies', label: 'Hoodies', count: '45+ styles', image: '/products/cat-hoodies.jpg', order: 4 },
  { key: 'joggers', label: 'Joggers', count: '40+ styles', image: '/products/cat-joggers.jpg', order: 5 },
  { key: 'jackets', label: 'Jackets', count: '30+ styles', image: '/products/cat-jackets.jpg', order: 6 },
  { key: 'bottomwear', label: 'Bottomwear', count: '50+ styles', image: '/products/cat-bottomwear.jpg', order: 7 },
]

const HERO_SLIDES = [
  { kicker: 'AUTUMN / WINTER 2026', title: 'WEAR YOUR\nSTORY', sub: 'Heavyweight cotton. Street-ready prints. Made for the bold.', cta: 'SHOP THE DROP', href: '#new', image: '/products/hero1.jpg', order: 1 },
  { kicker: 'OFFICIAL MERCH', title: 'POP CULTURE\nEDIT', sub: 'Movies. Music. Anime. Gaming — on premium fabric.', cta: 'EXPLORE', href: '#best', image: '/products/hero2.jpg', order: 2 },
  { kicker: 'END OF SEASON', title: 'FLAT 50%\nOFF', sub: 'Over 1000 styles, reduced. While stocks last.', cta: 'GRAB DEALS', href: '#sale', image: '/products/hero3.jpg', order: 3 },
]

const LOOKBOOK = [
  { image: '/products/look1.jpg', tag: 'STREETWEAR', title: 'The Layered Look', order: 1 },
  { image: '/products/look2.jpg', tag: 'ESSENTIALS', title: 'Everyday Staples', order: 2 },
  { image: '/products/look3.jpg', tag: 'STATEMENT', title: 'Bold & Graphic', order: 3 },
  { image: '/products/look4.jpg', tag: 'CLEAN FIT', title: 'Minimal Mondays', order: 4 },
]

const INFO_PAGES = [
  {
    key: 'about',
    title: 'About Glixy',
    kicker: 'Our Story',
    intro: "Glixy was born in 2023 out of a simple obsession — clothing that says something. We're a homegrown streetwear label out of Mumbai, designing officially-licensed merch and original drops for people who'd rather start a conversation than blend in.",
    sections: [
      { heading: 'What we make', body: ['Heavyweight oversized tees, structured shirts, hoodies and bottoms — every piece printed and stitched in India to retain colour and shape wash after wash.', 'Our drops happen every Friday, in limited runs. When a fit sells out, it usually stays out.'] },
      { heading: 'How we make it', body: ['We work with two GOTS-certified mills in Tirupur for the cotton, and partner with two family-run print houses in Bangalore for our DTG and screen prints.', "There's no middleman, no markup, no greenwashing. We tell you what something costs to make on every product page."] },
      { heading: 'Where we are headed', body: ['In 2026 we are opening two flagship stores — one in Bandra, one in Indiranagar — and launching womenswear with our autumn capsule. Subscribe to the newsletter to be on the list.'] },
    ],
  },
  {
    key: 'careers',
    title: 'Careers at Glixy',
    kicker: 'We are hiring',
    intro: "We're a small team that ships fast and trusts each other. If you love clothes, hate slide-decks, and want a hand in everything from product to marketing — read on.",
    sections: [
      { heading: 'Open roles', body: ['Senior Apparel Designer — Mumbai, hybrid', 'E-commerce Frontend Engineer (React/TypeScript) — remote, IST hours', 'Performance Marketer (Meta + Google) — remote', 'Studio Coordinator, Photography & Look-books — Mumbai, on-site'] },
      { heading: 'Why Glixy', body: ['Stock options from day one for every full-time role.', 'Unlimited paid leave, with a four-day work week between 15 June and 31 August.', '₹50,000 / year learning budget — books, courses, conferences.', 'Two paid trips a year to our mills and print houses so you know exactly where your work ends up.'] },
      { heading: 'How to apply', body: ['Drop your CV (or, honestly, just a link to anything you have made) to careers@glixy.in with the role in the subject line. We reply to every application within 7 working days.'] },
    ],
  },
  {
    key: 'sustainability',
    title: 'Sustainability',
    kicker: 'Made better',
    intro: 'Fashion is the second-most polluting industry on the planet. We are not going to fix that single-handedly, but we are not going to pretend it does not matter either. Here is where we are, honestly.',
    sections: [
      { heading: 'Materials', body: ['92% of our cotton is GOTS-certified organic, sourced from Tirupur.', 'All polyester used in our active line is 100% recycled (rPET).', 'No virgin polybags — every Glixy order ships in a fully compostable mailer.'] },
      { heading: 'Production', body: ['Water-based, AZO-free inks for every print.', 'Average production-to-delivery distance: 1,180 km. We do not ship from China.', 'Solar covers 41% of our largest print facility — targeting 80% by end of 2026.'] },
      { heading: 'Take-back', body: ['Send any worn-out Glixy piece back to us in any condition and we will recycle the fibres and give you ₹150 in store credit. Free shipping label included in every order.'] },
    ],
  },
  {
    key: 'privacy',
    title: 'Privacy Policy',
    kicker: lastUpdated,
    intro: 'Glixy ("we", "us") respects your privacy. This policy explains what personal data we collect, how we use it, and the rights you have. By using glixy.in you agree to this policy.',
    sections: [
      { heading: '1. What we collect', body: ['Account data: name, email, phone, password (hashed). Required only if you create an account.', 'Order data: shipping/billing addresses, items ordered, payment status. We never store card numbers — payments are handled by Razorpay (PCI-DSS Level 1).', 'Browsing data: device, browser, pages visited, referrer. Collected via first-party cookies and GA4. You can opt out via the cookie banner.'] },
      { heading: '2. How we use it', body: ['To fulfil orders, send shipping updates and process returns.', 'To send marketing emails — only if you opt in. You can unsubscribe from every email.', 'To improve the site (heatmaps, A/B tests). Always anonymised.'] },
      { heading: '3. Sharing', body: ['Shipping partners (Delhivery, BlueDart, XpressBees) get only what they need to deliver your order.', 'We never sell your data to third parties.'] },
      { heading: '4. Your rights', body: ['You can request a copy of your data, ask us to delete it, or correct it, by emailing privacy@glixy.in. We respond within 30 days as per the DPDP Act, 2023.'] },
    ],
  },
  {
    key: 'terms',
    title: 'Terms & Conditions',
    kicker: lastUpdated,
    intro: 'These Terms govern your use of glixy.in and any purchase you make from us. By placing an order you accept these Terms in full. If you do not agree, please do not use the site.',
    sections: [
      { heading: '1. Eligibility', body: ['You must be at least 18 years old, or have parental consent, to make a purchase on Glixy.', 'You agree to provide accurate, current and complete information at checkout.'] },
      { heading: '2. Pricing & availability', body: ['All prices are in INR and inclusive of GST.', 'We may correct typographical errors in pricing at any time. If a wrong price is shown after you have paid, you will be refunded the difference within 5 working days.', 'Stock is updated in real time. Rarely, an item may go out of stock between checkout and dispatch — we will refund you in full and notify you within 24 hours.'] },
      { heading: '3. Orders', body: ['Orders are confirmed once payment is received and a confirmation email is sent.', 'We reserve the right to cancel any order suspected of fraud, reselling or bulk-buying. Refund is processed within 7 working days in such cases.'] },
      { heading: '4. Intellectual property', body: ['All designs, prints, photographs and copy on glixy.in are the property of Glixy Lifestyle Pvt. Ltd. or our licensors.', 'You may not reproduce, sell or distribute our content without written permission.'] },
      { heading: '5. Liability', body: ["To the maximum extent permitted by law, Glixy's liability is limited to the value of the order in question. We are not liable for indirect or consequential losses."] },
      { heading: '6. Jurisdiction', body: ['These Terms are governed by the laws of India. Any dispute is subject to the exclusive jurisdiction of the courts of Mumbai.'] },
    ],
  },
  {
    key: 'shipping',
    title: 'Shipping & Delivery',
    kicker: 'Fast, free, tracked',
    intro: 'We ship across India, Monday to Saturday, from our warehouse in Bhiwandi. Every order is tracked end-to-end and you will get SMS / WhatsApp updates from dispatch to delivery.',
    sections: [
      { heading: 'Charges', body: ['Free Standard Shipping on every order above ₹999.', 'Below ₹999: a flat ₹49 contribution.', 'Express delivery (next-day in metros): ₹149 — choose at checkout.'] },
      { heading: 'Timelines', body: ['Metros (Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Pune, Kolkata): 2–4 working days.', 'Tier-2 / 3 cities: 3–6 working days.', 'Northeast and remote pin codes: 5–8 working days.', 'Order placed before 1 PM IST = dispatched the same day, Monday to Saturday.'] },
      { heading: 'International', body: ['We ship to the US, UK, UAE, Canada and Australia via DHL Express. Flat $25 shipping, delivered in 4–7 working days. Duties and taxes are calculated at checkout — no surprises.'] },
      { heading: 'Tracking', body: ['Use the Track Order link in the footer or click the tracking link in your dispatch email. Tracking is also embedded in your Glixy account.'] },
    ],
  },
  {
    key: 'returns',
    title: 'Returns & Exchanges',
    kicker: '15 days, easy & free',
    intro: "Tried it on and it isn't quite right? No drama. You have 15 days from the date of delivery to send it back, free of charge.",
    sections: [
      { heading: 'How it works', body: ['1. Go to Track Order in the footer, find your order, and click Return.', '2. Choose a refund or an exchange. Exchanges are free; refunds are credited to the original payment method.', '3. We pick up the parcel from your address within 48 hours.', '4. Refund is processed within 5 working days of the parcel reaching our warehouse.'] },
      { heading: "What's eligible", body: ['Unworn, unwashed items with original tags attached.', 'Original packaging is appreciated but not mandatory.'] },
      { heading: "What's not", body: ['Innerwear, socks and customised products are non-returnable for hygiene reasons.', 'Sale items marked "Final Sale" are not eligible for refund — exchange only.'] },
    ],
  },
  {
    key: 'faqs',
    title: 'Frequently Asked Questions',
    kicker: 'Quick answers',
    intro: 'If your question is not here, drop us a line and we will reply within 24 hours.',
    sections: [
      { heading: 'How do I know my size?', body: ['Every product page has a "Find my size" link with model fit notes, body measurements and a chest/length chart. If in doubt, our oversized tees fit relaxed — size down if you want a regular fit.'] },
      { heading: 'Do you offer Cash on Delivery?', body: ['Yes, COD is available for orders up to ₹3,000 across India. A non-refundable convenience fee of ₹49 applies.'] },
      { heading: 'Are your tees pre-shrunk?', body: ['Yes — every cotton garment is pre-shrunk and bio-washed. Wash inside-out, cold, and air dry to keep the print sharp.'] },
      { heading: 'Can I cancel an order?', body: ["You can cancel from your account within 4 hours of placing the order, before we dispatch. After that, you'll need to start a return."] },
      { heading: 'Where are you based?', body: ['Our HQ and studio are in Bandra West, Mumbai. Our warehouse and print houses are in Bhiwandi, Tirupur and Bangalore.'] },
    ],
  },
  {
    key: 'track',
    title: 'Track Your Order',
    kicker: 'Live updates',
    intro: 'Enter your order number (starts with GLX-) and the email or phone used at checkout. You will see the current status, the delivery agent, and an updated ETA.',
    sections: [
      { heading: 'Where do I find my order number?', body: ['It is at the top of your order confirmation email, on your WhatsApp confirmation, and on your account orders page.'] },
      { heading: 'Need a hand?', body: ['Email orders@glixy.in or WhatsApp +91 98765 43210 — we are around 7 days a week, 9 AM to 9 PM IST.'] },
    ],
  },
  {
    key: 'contact',
    title: 'Contact Us',
    kicker: 'Reach out',
    intro: 'Got a question, a suggestion or just want to say hi? We read everything ourselves.',
    sections: [
      { heading: 'Customer support', body: ['Email: hello@glixy.in', 'WhatsApp: +91 98765 43210', 'Hours: 9 AM – 9 PM IST, Monday to Sunday.'] },
      { heading: 'Press & collaborations', body: ['press@glixy.in — we typically respond within 48 hours.'] },
      { heading: 'HQ', body: ['Glixy Lifestyle Pvt. Ltd.', '4th Floor, Linking Road, Bandra West', 'Mumbai 400050, India', 'GSTIN: 27AABCG1234L1ZA'] },
    ],
  },
]

async function upsertProducts() {
  for (const p of PRODUCTS) {
    await Product.findOneAndUpdate({ slug: p.slug }, p, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    })
  }
}

async function upsertCategories() {
  for (const c of CATEGORIES) {
    await Category.findOneAndUpdate({ key: c.key }, c, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    })
  }
}

async function upsertHero() {
  if ((await HeroSlide.countDocuments()) === 0) {
    await HeroSlide.insertMany(HERO_SLIDES)
  }
}

async function upsertLookbook() {
  if ((await LookbookItem.countDocuments()) === 0) {
    await LookbookItem.insertMany(LOOKBOOK)
  }
}

async function upsertInfoPages() {
  for (const p of INFO_PAGES) {
    await InfoPage.findOneAndUpdate({ key: p.key }, p, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    })
  }
}

async function upsertAdmin() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || 'admin@glixy.com').toLowerCase().trim()
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || 'admin123'
  const existing = await AdminUser.findOne({ email })
  if (existing) {
    console.log(`[seed] admin already exists: ${email}`)
    return
  }
  const passwordHash = await bcrypt.hash(password, 10)
  await AdminUser.create({ email, name: 'Admin', passwordHash, role: 'superadmin' })
  console.log(`[seed] created admin: ${email} / ${password}`)
}

async function main() {
  await connectDB(process.env.MONGODB_URI)
  await upsertProducts()
  await upsertCategories()
  await upsertHero()
  await upsertLookbook()
  await upsertInfoPages()
  await upsertAdmin()
  console.log('[seed] done')
  await mongoose.disconnect()
}

main().catch((e) => {
  console.error('[seed:fatal]', e)
  process.exit(1)
})
