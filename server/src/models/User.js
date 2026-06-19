import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, default: '' },
    cart: {
      type: [{ productId: String, qty: Number }],
      default: [],
    },
    wishlist: { type: [String], default: [] },
    addresses: { type: [Object], default: [] },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export const User = mongoose.model('User', userSchema)
