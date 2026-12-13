import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api from '../api/api'

function Dashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const [weather, setWeather] = useState(null)
  const [weatherError, setWeatherError] = useState('')

  // SSP-8: today's weather for the city saved in the profile
  useEffect(() => {
    if (!token) return
    api.get('/weather')
      .then((res) => setWeather(res.data))
      .catch((err) => setWeatherError(err.response?.data?.message || 'Weather is not available right now'))
  }, [token])

  if (!token) return <Navigate to="/login" />

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="card">
      <h2>Welcome to StyleSphere</h2>
      <div className="weather">
        <p className="label">Today's weather</p>
        {weather && <p>{weather.city}: {Math.round(weather.temp)} &deg;C, {weather.condition}</p>}
        {weatherError && <p className="error">{weatherError}</p>}
        {!weather && !weatherError && <p>Loading...</p>}
      </div>
      <nav className="menu">
        <Link to="/outfit">Today's outfit</Link>
        <Link to="/wardrobe">My wardrobe</Link>
        <Link to="/wardrobe/add">Add clothing item</Link>
        <Link to="/profile">Edit profile</Link>
      </nav>
      <button onClick={logout}>Log out</button>
    </div>
  )
}

export default Dashboard
