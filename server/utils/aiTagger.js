// SSP-11: ask the Gemini vision API to suggest the type and colour of a clothing photo.
// Any failure throws an error with a status and a clear message, so the manual form still works.

const CATEGORIES = ['Top', 'Bottom', 'Dress', 'Outerwear', 'Footwear', 'Accessory']

const PROMPT =
  'You are a fashion assistant. Look at the clothing item in the photo and answer ONLY with JSON ' +
  'in this exact shape: {"category": "...", "colour": "..."}. ' +
  'category must be exactly one of: ' + CATEGORIES.join(', ') + '. ' +
  'colour is the main colour as one or two simple English words (for example "navy blue" or "black").'

function fail(message, status = 502) {
  const err = new Error(message)
  err.status = status
  return err
}

// Turns the text the model returned into { category, colour }. Kept separate so it can be tested without the API.
function parseTags(text) {
  let data
  try {
    data = JSON.parse(String(text).replace(/```json|```/g, '').trim())
  } catch {
    throw fail('The AI answer could not be read. Please fill the details by hand')
  }

  const category = CATEGORIES.find((c) => c.toLowerCase() === String(data.category || '').trim().toLowerCase())
  const colour = String(data.colour || '').trim().slice(0, 30)
  if (!category && !colour) throw fail('The AI could not recognise this item. Please fill the details by hand')

  return { category: category || '', colour: colour.toLowerCase() }
}

async function tagImage(buffer, mimeType) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw fail('AI tagging is not set up on the server. Please fill the details by hand')

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: mimeType, data: buffer.toString('base64') } },
              { text: PROMPT },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
      }),
      signal: AbortSignal.timeout(20000),
    })
  } catch (err) {
    console.error('Gemini request failed:', err.message)
    throw fail('AI tagging is not available right now. Please fill the details by hand')
  }

  if (!res.ok) {
    const detail = await res.text()
    console.error('Gemini error', res.status, detail.slice(0, 400))
    throw fail('AI tagging is not available right now. Please fill the details by hand')
  }

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw fail('The AI gave no answer. Please fill the details by hand')
  return parseTags(text)
}

module.exports = { tagImage, parseTags, CATEGORIES }
