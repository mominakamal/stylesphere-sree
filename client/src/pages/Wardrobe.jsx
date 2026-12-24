import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api from '../api/api'
import { colourOf, matchingItems, swatchOf } from '../utils/colourMatch'

const CATEGORIES = ['Top', 'Bottom', 'Dress', 'Outerwear', 'Footwear', 'Accessory']
const OCCASIONS = ['Casual', 'Formal', 'Party', 'Work', 'Traditional']

function Wardrobe() {
  const token = localStorage.getItem('token')
  const [items, setItems] = useState([])
  const [filters, setFilters] = useState({ category: '', occasion: '', colour: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    api.get('/wardrobe')
      .then((res) => setItems(res.data))
      .catch(() => setError('Could not load your wardrobe'))
      .finally(() => setLoading(false))
  }, [token])

  if (!token) return <Navigate to="/login" />

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  // SSP-6: delete an item after confirmation
  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from your wardrobe?`)) return
    setError('')
    try {
      await api.delete(`/wardrobe/${item._id}`)
      setItems(items.filter((i) => i._id !== item._id))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the item')
    }
  }

  // SSP-7: cost per wear = price / wear count
  const costPerWear = (item) => {
    if (!item.price) return 'Price not set'
    if (!item.wearCount) return 'Not worn yet'
    return `Rs ${(item.price / item.wearCount).toFixed(2)} per wear`
  }

  const shown = items.filter((item) =>
    (!filters.category || item.category === filters.category) &&
    (!filters.occasion || item.occasion === filters.occasion) &&
    (!filters.colour.trim() || colourOf(item).includes(filters.colour.trim().toLowerCase()) || item.colour.toLowerCase().includes(filters.colour.trim().toLowerCase()))
  )

  return (
    <div className="wide">
      <h2>My wardrobe</h2>
      <div className="filters">
        <select name="category" value={filters.category} onChange={handleChange}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select name="occasion" value={filters.occasion} onChange={handleChange}>
          <option value="">All occasions</option>
          {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <input name="colour" placeholder="Colour" value={filters.colour} onChange={handleChange} />
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && items.length === 0 && <p>Your wardrobe is empty. Add your first item.</p>}
      {!loading && !error && items.length > 0 && shown.length === 0 && <p>No items found for these filters.</p>}

      <div className="grid">
        {shown.map((item) => (
          <div className="item" key={item._id}>
            <img src={`http://localhost:5000${item.photo}`} alt={item.name} />
            <h4>{item.name}</h4>
            <p>{item.category} | {item.occasion}</p>
            <p>
              {swatchOf(item) && (
                <span
                  title={swatchOf(item)}
                  style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: swatchOf(item), border: '1px solid #ccc', marginRight: 6, verticalAlign: 'middle' }}
                />
              )}
              {item.colour}
            </p>
            {matchingItems(item, items).length > 0 && (
              <p>Goes well with: {matchingItems(item, items).map((m) => m.name).join(', ')}</p>
            )}
            <p>Price: {item.price ? `Rs ${item.price}` : '-'} | Worn: {item.wearCount || 0}</p>
            <p><strong>{costPerWear(item)}</strong></p>
            <div className="actions">
              <Link to={`/wardrobe/${item._id}/edit`} className="btn-link">Edit</Link>
              <button type="button" className="danger" onClick={() => handleDelete(item)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <p>
        <Link to="/wardrobe/add">Add item</Link> | <Link to="/dashboard">Back to dashboard</Link>
      </p>
    </div>
  )
}

export default Wardrobe
