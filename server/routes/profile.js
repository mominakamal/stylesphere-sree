const express = require('express')
const auth = require('../middleware/auth')
const User = require('../models/User')

const router = express.Router()
router.use(auth)

// SSP-3: view profile
router.get('/', async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ name: user.name, city: user.city, styles: user.styles, colours: user.colours })
  } catch (err) {
    next(err)
  }
})

// SSP-3: update profile
router.put('/', async (req, res, next) => {
  try {
    const { name, city, styles, colours } = req.body
    if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' })
    if (!city || !city.trim()) return res.status(400).json({ message: 'City is required' })
    if (!Array.isArray(styles) || styles.length === 0) {
      return res.status(400).json({ message: 'Pick at least one style' })
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name: name.trim(), city: city.trim(), styles, colours: colours || '' },
      { new: true }
    )
    res.json({ name: user.name, city: user.city, styles: user.styles, colours: user.colours })
  } catch (err) {
    next(err)
  }
})

module.exports = router
