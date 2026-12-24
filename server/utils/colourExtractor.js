// SSP-12: find the main colour of a clothing photo with the open-source library node-vibrant.
// Nothing here ever throws: if anything goes wrong it returns null and the item keeps its typed colour.

const NAMES = ['black', 'white', 'grey', 'red', 'pink', 'orange', 'yellow', 'green', 'blue', 'purple', 'brown', 'beige', 'navy']

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  let h
  if (max === r) h = ((g - b) / d) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h = (h * 60 + 360) % 360
  return [h, s, l]
}

// Maps a hex colour to the nearest simple colour name from NAMES.
function hexToName(hex) {
  const [h, s, l] = rgbToHsl(hexToRgb(hex))
  if (l < 0.1) return 'black'
  if (l > 0.92) return 'white'
  if (s < 0.12) return l < 0.3 ? 'black' : l > 0.8 ? 'white' : 'grey'
  if (h < 15 || h >= 345) return l > 0.72 ? 'pink' : l < 0.25 ? 'brown' : 'red'
  if (h < 40) {
    if (l < 0.35) return 'brown'
    if (s < 0.45 && l > 0.6) return 'beige'
    return 'orange'
  }
  if (h < 65) return s < 0.45 && l > 0.6 ? 'beige' : l < 0.3 ? 'brown' : 'yellow'
  if (h < 165) return 'green'
  if (h < 255) return h > 215 && l < 0.28 ? 'navy' : 'blue'
  if (h < 290) return 'purple'
  return l > 0.65 ? 'pink' : 'purple'
}

// The photo background is often white or light grey, so very light swatches are ignored when anything else exists.
function pickDominant(palette) {
  const swatches = Object.values(palette || {}).filter(Boolean)
  if (swatches.length === 0) return null
  const notBackground = swatches.filter((sw) => {
    const [, , l] = rgbToHsl(hexToRgb(sw.hex))
    return l < 0.93
  })
  const pool = notBackground.length > 0 ? notBackground : swatches
  const best = pool.reduce((a, b) => (b.population > a.population ? b : a))
  return { name: hexToName(best.hex), hex: best.hex }
}

async function extractColour(filePath) {
  try {
    const { Vibrant } = await import('node-vibrant/node')
    const palette = await Vibrant.from(filePath).getPalette()
    return pickDominant(palette)
  } catch (err) {
    console.error('Colour extraction failed:', err.message)
    return null
  }
}

module.exports = { extractColour, hexToName, pickDominant, NAMES }
