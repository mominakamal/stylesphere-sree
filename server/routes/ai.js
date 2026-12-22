const express = require('express')
const auth = require('../middleware/auth')
const uploadMemory = require('../middleware/uploadMemory')
const { tagImage } = require('../utils/aiTagger')

const router = express.Router()
router.use(auth)

// SSP-11: suggest category and colour for a photo. The wardrobe upload (POST /api/wardrobe) is unchanged.
router.post('/tag', uploadMemory.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please choose a photo' })
    const tags = await tagImage(req.file.buffer, req.file.mimetype)
    res.json(tags)
  } catch (err) {
    next(err)
  }
})

module.exports = router
