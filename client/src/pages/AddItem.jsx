import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import api from '../api/api'

const CATEGORIES = ['Top', 'Bottom', 'Dress', 'Outerwear', 'Footwear', 'Accessory']
const OCCASIONS = ['Casual', 'Formal', 'Party', 'Work', 'Traditional']
const MAX_SIZE = 5 * 1024 * 1024

function AddItem() {
  const token = localStorage.getItem('token')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [form, setForm] = useState({ name: '', category: '', colour: '', occasion: '', price: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [aiNote, setAiNote] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  if (!token) return <Navigate to="/login" />

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // SSP-11: ask the server for AI suggestions after a photo is chosen.
  // If the AI fails, the form stays as it is and can be filled by hand.
  const suggestTags = async (photo) => {
    setAiNote('')
    setAiLoading(true)
    try {
      const data = new FormData()
      data.append('photo', photo)
      const res = await api.post('/ai/tag', data)
      setForm((current) => ({
        ...current,
        category: res.data.category || current.category,
        colour: res.data.colour || current.colour,
      }))
      setAiNote('AI suggested the type and colour. You can change them.')
    } catch (err) {
      setAiNote(err.response?.data?.message || 'AI tagging is not available. Please fill the details by hand.')
    } finally {
      setAiLoading(false)
    }
  }

  const handleFile = (e) => {
    const picked = e.target.files[0]
    setError('')
    if (!picked) return
    if (!['image/jpeg', 'image/png'].includes(picked.type)) {
      setFile(null)
      setPreview('')
      return setError('Only JPG or PNG photos are allowed')
    }
    if (picked.size > MAX_SIZE) {
      setFile(null)
      setPreview('')
      return setError('Photo must be 5 MB or smaller')
    }
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
    suggestTags(picked)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!file) return setError('Please choose a photo')
    if (!form.name.trim()) return setError('Item name is required')
    if (!form.category) return setError('Choose a category')
    if (!form.colour.trim()) return setError('Colour is required')
    if (!form.occasion) return setError('Choose an occasion')
    if (form.price === '' || Number(form.price) <= 0) return setError('Price must be more than 0')

    const data = new FormData()
    data.append('photo', file)
    data.append('name', form.name)
    data.append('category', form.category)
    data.append('colour', form.colour)
    data.append('occasion', form.occasion)
    data.append('price', form.price)

    try {
      await api.post('/wardrobe', data)
      setSuccess('Item added to your wardrobe')
      setForm({ name: '', category: '', colour: '', occasion: '', price: '' })
      setFile(null)
      setPreview('')
      setAiNote('')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server')
    }
  }

  return (
    <div className="card">
      <h2>Add a clothing item</h2>
      <form onSubmit={handleSubmit}>
        <input type="file" accept="image/png, image/jpeg" onChange={handleFile} />
        {preview && <img src={preview} alt="Preview" className="preview" />}
        {aiLoading && <p className="label">AI is looking at your photo...</p>}
        {aiNote && !aiLoading && <p className="success">{aiNote}</p>}
        <input name="name" placeholder="Item name (e.g. Blue kurta)" value={form.name} onChange={handleChange} />
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input name="colour" placeholder="Colour (e.g. navy)" value={form.colour} onChange={handleChange} />
        <select name="occasion" value={form.occasion} onChange={handleChange}>
          <option value="">Select occasion</option>
          {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <input name="price" type="number" min="1" placeholder="Price (Rs)" value={form.price} onChange={handleChange} />
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button type="submit">Add item</button>
      </form>
      <p><Link to="/dashboard">Back to dashboard</Link></p>
    </div>
  )
}

export default AddItem