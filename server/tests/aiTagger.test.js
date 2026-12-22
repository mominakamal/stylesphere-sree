// Run with: node server/tests/aiTagger.test.js   (no API key or internet needed)
const assert = require('assert')
const { parseTags } = require('../utils/aiTagger')

assert.deepStrictEqual(parseTags('{"category":"Top","colour":"Navy Blue"}'), { category: 'Top', colour: 'navy blue' })
assert.deepStrictEqual(parseTags('```json\n{"category":"bottom","colour":"black"}\n```'), { category: 'Bottom', colour: 'black' })
assert.deepStrictEqual(parseTags('{"category":"Spaceship","colour":"red"}'), { category: '', colour: 'red' })
assert.throws(() => parseTags('not json at all'), /could not be read/)
assert.throws(() => parseTags('{"category":"x","colour":""}'), /could not recognise/)

console.log('aiTagger tests passed')
