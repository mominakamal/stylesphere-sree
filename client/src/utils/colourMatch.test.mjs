// Run with: node client/src/utils/colourMatch.test.mjs
import assert from 'assert'
import { canonicalColour, colourOf, swatchOf, coloursMatch, itemsMatch, matchingItems } from './colourMatch.js'

assert.strictEqual(canonicalColour('Navy Blue'), 'navy')
assert.strictEqual(canonicalColour('mauve'), 'purple')
assert.strictEqual(canonicalColour('light cream'), 'beige')
assert.strictEqual(canonicalColour('  '), '')
assert.strictEqual(canonicalColour('zzz'), '')
assert.strictEqual(canonicalColour('champagne'), 'beige')

// the typed colour wins over a wrong colour found in the photo
assert.strictEqual(colourOf({ colour: 'black', dominantColour: { name: 'beige', hex: '#d8c3a5' } }), 'black')
// unknown typed word: fall back to the photo colour
assert.strictEqual(colourOf({ colour: 'zzz', dominantColour: { name: 'red', hex: '#cc1c34' } }), 'red')
assert.strictEqual(colourOf({ colour: 'zzz' }), 'zzz')
assert.strictEqual(swatchOf({ colour: 'black', dominantColour: { name: 'beige', hex: '#d8c3a5' } }), '#1a1a1a')
assert.strictEqual(swatchOf({ colour: 'zzz', dominantColour: { name: 'red', hex: '#cc1c34' } }), '#c62828')

assert.ok(coloursMatch('black', 'red'))
assert.ok(coloursMatch('blue', 'green'))
assert.ok(!coloursMatch('red', 'green'))
assert.ok(!coloursMatch('red', 'red'))
assert.ok(!coloursMatch('', 'red'))

const top = { _id: '1', category: 'Top', occasion: 'Casual', colour: 'navy blue' }
const jeans = { _id: '2', category: 'Bottom', occasion: 'Casual', colour: 'blue' }
const officePants = { _id: '3', category: 'Bottom', occasion: 'Work', colour: 'black' }
const lehnga = { _id: '4', category: 'Dress', occasion: 'Traditional', colour: 'black' }
const maxi = { _id: '5', category: 'Dress', occasion: 'Traditional', colour: 'mint green' }
const shoes = { _id: '6', category: 'Footwear', occasion: 'Traditional', colour: 'champagne' }
const redTop = { _id: '7', category: 'Top', occasion: 'Casual', colour: 'red' }
const all = [top, jeans, officePants, lehnga, maxi, shoes, redTop]

// a casual top never goes with a traditional dress
assert.deepStrictEqual(matchingItems(top, all).map((i) => i._id), ['2', '3'])
// a dress never goes with a top or another dress, only with shoes (same occasion)
assert.deepStrictEqual(matchingItems(lehnga, all).map((i) => i._id), ['6'])
// colours still matter: red top with blue jeans do not match, with black office pants they do
assert.deepStrictEqual(matchingItems(redTop, all).map((i) => i._id), ['3'])
assert.ok(!itemsMatch(top, top))
console.log('colourMatch tests passed')
