// Run with: node server/tests/colourExtractor.test.js   (no internet needed)
const assert = require('assert')
const { hexToName, pickDominant } = require('../utils/colourExtractor')

assert.strictEqual(hexToName('#000000'), 'black')
assert.strictEqual(hexToName('#ffffff'), 'white')
assert.strictEqual(hexToName('#808080'), 'grey')
assert.strictEqual(hexToName('#cc1c34'), 'red')
assert.strictEqual(hexToName('#142c6c'), 'navy')
assert.strictEqual(hexToName('#2757d7'), 'blue')
assert.strictEqual(hexToName('#1e8449'), 'green')
assert.strictEqual(hexToName('#f4ccd4'), 'pink')
assert.strictEqual(hexToName('#e0b84c'), 'yellow')
assert.strictEqual(hexToName('#6b3f1d'), 'brown')
assert.strictEqual(hexToName('#d8c3a5'), 'beige')

// a light background that is bigger than the garment must not win
const palette = {
  LightMuted: { hex: '#fcfcfc', population: 1275 },
  Vibrant: { hex: '#cc1c34', population: 1056 },
  DarkVibrant: { hex: '#74101d', population: 0 },
}
assert.deepStrictEqual(pickDominant(palette), { name: 'red', hex: '#cc1c34' })
assert.strictEqual(pickDominant({}), null)
assert.deepStrictEqual(pickDominant({ A: { hex: '#fcfcfc', population: 10 } }), { name: 'white', hex: '#fcfcfc' })

console.log('colourExtractor tests passed')
