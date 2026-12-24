const mongoose = require('mongoose')

const itemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Top', 'Bottom', 'Dress', 'Outerwear', 'Footwear', 'Accessory'],
    },
    colour: { type: String, required: true, trim: true },
    occasion: {
      type: String,
      required: true,
      enum: ['Casual', 'Formal', 'Party', 'Work', 'Traditional'],
    },
    photo: { type: String, required: true }, // path such as /uploads/abc.jpg
    price: { type: Number, default: 0, min: 0 },
    wearCount: { type: Number, default: 0, min: 0 },
    // SSP-12: main colour found in the photo; old items do not have it
    dominantColour: {
      name: { type: String },
      hex: { type: String },
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Item', itemSchema)
