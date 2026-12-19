const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()
const EMAIL_RE = /^\S+@\S+\.\S+$/

// SSP-1: register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' })
    if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email' })
    if (!password || password.length < 8 || !/\d/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters and include a number' })
    }

    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' })

    const passwordHash = await bcrypt.hash(password, 10)
    await User.create({ name, email, passwordHash })
    res.status(201).json({ message: 'Account created' })
  } catch (err) {
    next(err)
  }
})

// SSP-2: login (logout is done on the client by removing the token)
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })

    const user = await User.findOne({ email: email.toLowerCase() })
    const ok = user && (await bcrypt.compare(password, user.passwordHash))
    if (!ok) return res.status(401).json({ message: 'Wrong email or password' })

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token })
  } catch (err) {
    next(err)
  }
})

module.exports = router
