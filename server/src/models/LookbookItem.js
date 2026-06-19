import mongoose from 'mongoose'

const lookSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    tag: { type: String, default: '' },
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const LookbookItem = mongoose.model('LookbookItem', lookSchema)
