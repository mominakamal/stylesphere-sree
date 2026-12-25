const express = require('express')
const fs = require('fs')
const path = require('path')
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')
const Item = require('../models/Item')
const { extractColour } = require('../utils/colourExtractor')

const router = express.Router()
router.use(auth)

const CATEGORIES = Item.schema.path('category').enumValues
const OCCASIONS = Item.schema.path('occasion').enumValues

function validate(body) {
  const { name, category, colour, occasion, price } = body
  if (!name || !name.trim()) return 'Item name is required'
  if (!CATEGORIES.includes(category)) return 'Choose a category'
  if (!colour || !colour.trim()) return 'Colour is required'
  if (!OCCASIONS.includes(occasion)) return 'Choose an occasion'
  if (price !== undefined && price !== '' && !(Number(price) > 0)) return 'Price must be more than 0'
  return null
}

function removePhoto(photoPath) {
  const file = path.join(__dirname, '..', photoPath)
  fs.unlink(file, () => {})
}

// SSP-5: list the wardrobe of the logged-in user (filters are applied on the client)
router.get('/', async (req, res, next) => {
  try {
    const items = await Item.find({ user: req.userId }).sort({ createdAt: -1 })
    res.json(items)
  } catch (err) {
    next(err)
  }
})

// SSP-4 (and SSP-7 price): upload a photo with details
router.post('/', upload.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please choose a photo' })
    const problem = validate(req.body)
    if (problem) {
      removePhoto(`/uploads/${req.file.filename}`)
      return res.status(400).json({ message: problem })
    }

    const { name, category, colour, occasion, price } = req.body
    // SSP-12: null when extraction fails, the item is still saved with the typed colour
    const dominantColour = await extractColour(req.file.path)
    const item = await Item.create({
      user: req.userId,
      name,
      category,
      colour,
      occasion,
      price: price ? Number(price) : 0,
      photo: `/uploads/${req.file.filename}`,
      ...(dominantColour ? { dominantColour } : {}),
    })
    res.status(201).json(item)
  } catch (err) {
    next(err)
  }
})

// SSP-6 (and SSP-7): edit an item
router.put('/:id', async (req, res, next) => {
  try {
    const problem = validate(req.body)
    if (problem) return res.status(400).json({ message: problem })

    const { name, category, colour, occasion, price } = req.body
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { name, category, colour, occasion, price: price ? Number(price) : 0 },
      { new: true }
    )
    if (!item) return res.status(404).json({ message: 'Item not found' })
    res.json(item)
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Item not found' })
    next(err)
  }
})

// SSP-6: delete an item
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Item.findOneAndDelete({ _id: req.params.id, user: req.userId })
    if (!item) return res.status(404).json({ message: 'Item not found' })
    removePhoto(item.photo)
    res.json({ message: 'Item deleted' })
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Item not found' })
    next(err)
  }
})

module.exports = router
