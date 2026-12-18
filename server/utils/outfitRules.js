// SSP-9 / SSP-10: simple temperature rules, no AI.
//   above 30 C        -> top + bottom (light clothes, no outerwear)
//   15 C to 30 C      -> top + bottom
//   below 15 C        -> top + bottom + outerwear
// Items in `excludeIds` are skipped when another choice exists, so "regenerate" gives a different outfit.

function pick(items, excludeIds) {
  if (items.length === 0) return null
  const fresh = items.filter((i) => !excludeIds.includes(String(i._id)))
  const pool = fresh.length > 0 ? fresh : items
  return pool[Math.floor(Math.random() * pool.length)]
}

function buildOutfit(items, temp, excludeIds = []) {
  const byCategory = (c) => items.filter((i) => i.category === c)
  const top = pick(byCategory('Top'), excludeIds)
  const bottom = pick(byCategory('Bottom'), excludeIds)
  const needsOuterwear = temp < 15
  const outerwear = needsOuterwear ? pick(byCategory('Outerwear'), excludeIds) : null

  const missing = []
  if (!top) missing.push('a top')
  if (!bottom) missing.push('a bottom')
  if (needsOuterwear && !outerwear) missing.push('outerwear')

  return { top, bottom, outerwear, temp, missing }
}

module.exports = { buildOutfit }
