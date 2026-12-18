const express = require('express')
const auth = require('../middleware/auth')
const User = require('../models/User')
const { getWeather } = require('../utils/weather')

const router = express.Router()
router.use(auth)

// SSP-8: today's weather for the city saved in the profile
router.get('/', async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
    if (!user || !user.city) {
      return res.status(400).json({ message: 'Add your city in your profile to see the weather' })
    }
    res.json(await getWeather(user.city))
  } catch (err) {
    next(err)
  }
})

module.exports = router
