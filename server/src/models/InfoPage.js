import mongoose from 'mongoose'

const sectionSchema = new mongoose.Schema(
  {
    heading: { type: String, default: '' },
    body: { type: [String], default: [] },
  },
  { _id: false }
)

const infoPageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    kicker: { type: String, default: '' },
    intro: { type: String, default: '' },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true }
)

export const InfoPage = mongoose.model('InfoPage', infoPageSchema)
