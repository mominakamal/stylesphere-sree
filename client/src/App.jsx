import { Routes, Route, Navigate } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import AddItem from './pages/AddItem'
import EditItem from './pages/EditItem'
import Wardrobe from './pages/Wardrobe'
import Outfit from './pages/Outfit'

function App() {
  return (
   <Routes>
  <Route path="/" element={<Navigate to="/login" />} />
  <Route path="/register" element={<Register />} />
  <Route path="/login" element={<Login />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/profile" element={<Profile />} />
  <Route path="/wardrobe/add" element={<AddItem />} />
  <Route path="/wardrobe/:id/edit" element={<EditItem />} />
  <Route path="/wardrobe" element={<Wardrobe />} />
  <Route path="/outfit" element={<Outfit />} />
</Routes>
  )
}

export default App
