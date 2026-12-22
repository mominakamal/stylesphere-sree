const multer = require('multer')

// Keeps the photo in memory only (used for AI tagging, nothing is saved to uploads/)
const fileFilter = (req, file, cb) => {
  if (['image/jpeg', 'image/png'].includes(file.mimetype)) return cb(null, true)
  const err = new Error('Only JPG or PNG photos are allowed')
  err.status = 400
  cb(err)
}

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
})
