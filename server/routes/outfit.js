const express = require('express')
const auth = require('../middleware/auth')
const User = require('../models/User')
const Item = require('../models/Item')
const { getWeather } = require('../utils/weather')
const { buildOutfit } = require('../utils/outfitRules')

const router = express.Router()
router.use(auth)

// SSP-9 and SSP-10: daily outfit by weather. ?exclude=id1,id2 asks for a different outfit.
router.get('/', async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user || !user.city) {
      return res.status(400).json({ message: 'Add your city in your profile to get an outfit' })
    }

    const weather = await getWeather(user.city)
    const items = await Item.find({ user: req.userId })
    const exclude = req.query.exclude ? String(req.query.exclude).split(',') : []
    const outfit = buildOutfit(items, weather.temp, exclude)

    if (outfit.missing.length > 0) {
      return res.status(400).json({
        message: `Add ${outfit.missing.join(' and ')} to your wardrobe to get an outfit`,
      })
    }
    res.json({ top: outfit.top, bottom: outfit.bottom, outerwear: outfit.outerwear, temp: outfit.temp })
  } catch (err) {
    next(err)
  }
})

// SSP-10: mark an outfit as worn, +1 wear count on each item
router.post('/worn', async (req, res, next) => {
  try {
    const { itemIds } = req.body
    if (!Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({ message: 'No items to mark as worn' })
    }
    await Item.updateMany({ _id: { $in: itemIds }, user: req.userId }, { $inc: { wearCount: 1 } })
    res.json({ message: 'Marked as worn' })
  } catch (err) {
    if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid items' })
    next(err)
  }
})

module.exports = router
