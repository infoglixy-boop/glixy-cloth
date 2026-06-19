import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    brand: { type: String, default: 'Glixy Originals' },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    badge: { type: String, default: '' },
    image: { type: String, default: '' },
    seed: { type: String, default: '' },
    category: {
      type: String,
      enum: ['tees', 'oversized', 'shirts', 'hoodies', 'joggers', 'jackets', 'bottomwear'],
      required: true,
    },
    section: { type: String, enum: ['new', 'best', 'sale'], required: true, index: true },
    stock: { type: Number, default: 100 },
    sizes: { type: [String], default: ['S', 'M', 'L', 'XL'] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Product = mongoose.model('Product', productSchema)
