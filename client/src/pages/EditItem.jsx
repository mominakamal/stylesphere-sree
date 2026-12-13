import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import api from '../api/api'

const CATEGORIES = ['Top', 'Bottom', 'Dress', 'Outerwear', 'Footwear', 'Accessory']
const OCCASIONS = ['Casual', 'Formal', 'Party', 'Work', 'Traditional']

// SSP-6: edit an existing item (SSP-7: price is editable too)
function EditItem() {
  const token = localStorage.getItem('token')
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', category: '', colour: '', occasion: '', price: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    api.get('/wardrobe')
      .then((res) => {
        const item = res.data.find((i) => i._id === id)
        if (!item) return setError('Item not found')
        setForm({
          name: item.name || '',
          category: item.category || '',
          colour: item.colour || '',
          occasion: item.occasion || '',
          price: item.price ?? '',
        })
      })
      .catch(() => setError('Could not load the item'))
      .finally(() => setLoading(false))
  }, [token, id])

  if (!token) return <Navigate to="/login" />

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim()) return setError('Item name is required')
    if (!form.category) return setError('Choose a category')
    if (!form.colour.trim()) return setError('Colour is required')
    if (!form.occasion) return setError('Choose an occasion')
    if (form.price === '' || Number(form.price) <= 0) return setError('Price must be more than 0')

    try {
      await api.put(`/wardrobe/${id}`, { ...form, price: Number(form.price) })
      setSuccess('Changes saved')
      setTimeout(() => navigate('/wardrobe'), 800)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server')
    }
  }

  return (
    <div className="card">
      <h2>Edit item</h2>
      {loading && <p>Loading...</p>}
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Item name" value={form.name} onChange={handleChange} />
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input name="colour" placeholder="Colour" value={form.colour} onChange={handleChange} />
        <select name="occasion" value={form.occasion} onChange={handleChange}>
          <option value="">Select occasion</option>
          {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <input name="price" type="number" min="1" placeholder="Price (Rs)" value={form.price} onChange={handleChange} />
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button type="submit">Save changes</button>
      </form>
      <p><Link to="/wardrobe">Back to wardrobe</Link></p>
    </div>
  )
}

export default EditItem
