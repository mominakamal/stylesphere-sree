require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const mongoose = require('mongoose')

const authRoutes = require('./routes/auth')
const profileRoutes = require('./routes/profile')
const wardrobeRoutes = require('./routes/wardrobe')
const weatherRoutes = require('./routes/weather')
const outfitRoutes = require('./routes/outfit')
const aiRoutes = require('./routes/ai')

const app = express()

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/wardrobe', wardrobeRoutes)
app.use('/api/weather', weatherRoutes)
app.use('/api/outfit', outfitRoutes)
app.use('/api/ai', aiRoutes)

// Every error leaves the server as { message } because the client reads err.response.data.message
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Photo must be 5 MB or smaller' })
  }
  if (err.status) {
    return res.status(err.status).json({ message: err.message })
  }
  console.error(err)
  res.status(500).json({ message: 'Something went wrong on the server' })
})

const PORT = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
