// Calls OpenWeatherMap for a city. Throws errors with a status and a clear message.
async function getWeather(city) {
  const key = process.env.OPENWEATHER_API_KEY
  if (!key) {
    const err = new Error('Weather service is not set up on the server')
    err.status = 502
    throw err
  }

  const url =
    'https://api.openweathermap.org/data/2.5/weather?units=metric&q=' +
    encodeURIComponent(city) +
    '&appid=' +
    key

  let res
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  } catch {
    const err = new Error('Weather is not available right now. Please try again later')
    err.status = 502
    throw err
  }

  if (res.status === 404) {
    const err = new Error(`We could not find the city "${city}". Check the city in your profile`)
    err.status = 404
    throw err
  }
  if (!res.ok) {
    const err = new Error('Weather is not available right now. Please try again later')
    err.status = 502
    throw err
  }

  const data = await res.json()
  return {
    city: data.name || city,
    temp: data.main.temp,
    condition: data.weather && data.weather[0] ? data.weather[0].description : 'unknown',
  }
}

module.exports = { getWeather }
