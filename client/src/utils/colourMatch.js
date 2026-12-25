// SSP-12: colour naming and simple "goes well with" rules. No AI, just small tables.
// The colour the user typed (or accepted from the AI suggestion) is trusted first.
// The colour found in the photo is only a fallback, because photos with people and backgrounds can fool it.

const NEUTRALS = ['black', 'white', 'grey', 'beige', 'navy']

const NEIGHBOURS = {
  red: ['pink', 'orange'],
  pink: ['red', 'purple'],
  orange: ['yellow', 'brown'],
  yellow: ['green', 'orange'],
  green: ['yellow', 'blue'],
  blue: ['green', 'purple'],
  purple: ['pink', 'blue'],
  brown: ['orange', 'beige'],
}

// Words people type, mapped to the simple names used above.
const SYNONYMS = {
  'navy blue': 'navy', navy: 'navy',
  black: 'black', charcoal: 'grey',
  white: 'white', 'off white': 'white', ivory: 'white', 'off-white': 'white',
  grey: 'grey', gray: 'grey', silver: 'grey',
  red: 'red', maroon: 'red', burgundy: 'red', crimson: 'red', wine: 'red',
  pink: 'pink', rose: 'pink', blush: 'pink', magenta: 'pink', fuchsia: 'pink',
  orange: 'orange', peach: 'orange', coral: 'orange', rust: 'orange',
  yellow: 'yellow', mustard: 'yellow', gold: 'yellow', golden: 'yellow',
  green: 'green', olive: 'green', mint: 'green', emerald: 'green', sage: 'green', teal: 'green',
  blue: 'blue', sky: 'blue', turquoise: 'blue', cyan: 'blue', aqua: 'blue',
  purple: 'purple', mauve: 'purple', lavender: 'purple', violet: 'purple', lilac: 'purple',
  brown: 'brown', chocolate: 'brown', coffee: 'brown', maroon_brown: 'brown',
  beige: 'beige', cream: 'beige', champagne: 'beige', khaki: 'beige', tan: 'beige', nude: 'beige', camel: 'beige',
}

const SWATCH = {
  black: '#1a1a1a', white: '#f5f5f5', grey: '#9e9e9e', red: '#c62828', pink: '#f48fb1', orange: '#ef6c00',
  yellow: '#fbc02d', green: '#2e7d32', blue: '#1976d2', purple: '#7b1fa2', brown: '#6d4c41', beige: '#d7c4a3', navy: '#1a237e',
}

// Turns what the user typed ("Navy Blue", "mauve", "light cream") into one simple name, or '' if unknown.
export function canonicalColour(text) {
  const t = String(text || '').trim().toLowerCase()
  if (!t) return ''
  if (SYNONYMS[t]) return SYNONYMS[t]
  const words = t.split(/[\s,/]+/)
  for (const w of words) if (SYNONYMS[w]) return SYNONYMS[w]
  return ''
}

// Typed colour first, then the colour found in the photo, then the raw typed text.
export function colourOf(item) {
  return (
    canonicalColour(item.colour) ||
    (item.dominantColour && item.dominantColour.name) ||
    String(item.colour || '').trim().toLowerCase()
  )
}

export function swatchOf(item) {
  const name = colourOf(item)
  return SWATCH[name] || (item.dominantColour && item.dominantColour.hex) || ''
}

export function coloursMatch(a, b) {
  if (!a || !b) return false
  if (NEUTRALS.includes(a) || NEUTRALS.includes(b)) return true
  if (a === b) return false
  return (NEIGHBOURS[a] || []).includes(b) || (NEIGHBOURS[b] || []).includes(a)
}

// A Top goes with a Bottom, a Dress is already a full outfit, so it only goes with outerwear, shoes and accessories.
const PARTNERS = {
  Top: ['Bottom', 'Outerwear', 'Footwear', 'Accessory'],
  Bottom: ['Top', 'Outerwear', 'Footwear', 'Accessory'],
  Dress: ['Outerwear', 'Footwear', 'Accessory'],
  Outerwear: ['Top', 'Bottom', 'Dress'],
  Footwear: ['Top', 'Bottom', 'Dress'],
  Accessory: ['Top', 'Bottom', 'Dress'],
}

// Casual and Work clothes go together; every other occasion only goes with the same occasion.
function occasionsMatch(a, b) {
  if (a === b) return true
  const everyday = ['Casual', 'Work']
  return everyday.includes(a) && everyday.includes(b)
}

export function itemsMatch(a, b) {
  if (a._id === b._id) return false
  if (!(PARTNERS[a.category] || []).includes(b.category)) return false
  if (!occasionsMatch(a.occasion, b.occasion)) return false
  return coloursMatch(colourOf(a), colourOf(b))
}

// Up to `limit` other items that go with this item (right category, same kind of occasion, matching colour).
export function matchingItems(item, items, limit = 3) {
  return items.filter((other) => itemsMatch(item, other)).slice(0, limit)
}
