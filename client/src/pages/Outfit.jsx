import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api from '../api/api'

// SSP-9: daily outfit by weather. SSP-10: regenerate and mark as worn
function Outfit() {
  const token = localStorage.getItem('token')
  const [outfit, setOutfit] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  const loadOutfit = useCallback((excludeIds = []) => {
    setError('')
    setSuccess('')
    setLoading(true)
    api.get('/outfit', { params: excludeIds.length ? { exclude: excludeIds.join(',') } : {} })
      .then((res) => setOutfit(res.data))
      .catch((err) => {
        setOutfit(null)
        setError(err.response?.data?.message || 'Could not get an outfit right now')
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (token) loadOutfit()
  }, [token, loadOutfit])

  if (!token) return <Navigate to="/login" />

  const pieces = outfit
    ? [outfit.top, outfit.bottom, outfit.outerwear].filter(Boolean)
    : []

  const regenerate = () => loadOutfit(pieces.map((p) => p._id))

  const markWorn = async () => {
    setError('')
    setSuccess('')
    try {
      await api.post('/outfit/worn', { itemIds: pieces.map((p) => p._id) })
      setSuccess('Marked as worn. Wear counts updated.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not mark the outfit as worn')
    }
  }

  return (
    <div className="wide">
      <h2>Today's outfit</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      {outfit && (
        <>
          <p>Picked for {Math.round(outfit.temp)} &deg;C</p>
          <div className="grid">
            {pieces.map((item) => (
              <div className="item" key={item._id}>
                <img src={`http://localhost:5000${item.photo}`} alt={item.name} />
                <h4>{item.name}</h4>
                <p>{item.category} | {item.colour}</p>
              </div>
            ))}
          </div>
          <div className="actions outfit-actions">
            <button type="button" onClick={regenerate}>Show another outfit</button>
            <button type="button" onClick={markWorn}>Mark as worn</button>
          </div>
        </>
      )}

      <p><Link to="/dashboard">Back to dashboard</Link></p>
    </div>
  )
}

export default Outfit
