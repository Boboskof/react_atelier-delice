import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Accueil from './pages/Accueil.jsx'
import Presentation from './pages/Presentation.jsx'
import Boutique from './pages/Boutique.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Mediatheque from './pages/Mediatheque.jsx'
import { Navigate } from 'react-router-dom'
import AddImage from './pages/AddImage.jsx'
import AddEquipe from './pages/AddEquipe.jsx'
import ListEmploye from './pages/ListEmploye.jsx'
import UpdateEmploye from './pages/UpdateEmploye.jsx'
import Panier from './pages/Panier.jsx'

function App() {

  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/presentation" element={<Presentation />} />
          <Route path="/boutique" element={<Boutique />} />
          <Route path="/blog" element={<div className="p-6 text-white">Page de blog</div>} />
          <Route path="/contact" element={<div className="p-6 text-white">Page de contact</div>} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/mediatheque" element={<Protected roleDenied="client"><Mediatheque /></Protected>} />
          <Route path="/addimage" element={<Protected roleDenied="client"><AddImage /></Protected>} />
          <Route path="/addequipe" element={<Protected roleDenied="client"><AddEquipe /></Protected>} />
          <Route path="/listemploye" element={<Protected roleDenied="client"><ListEmploye /></Protected>} />
          <Route path="/listemploye/:id" element={<Protected roleDenied="client"><UpdateEmploye /></Protected>} />
          <Route path="/panier" element={<Panier />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App

function Protected({ children, roleDenied, allowOnly }) {
  const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
  const role = (() => { try { return localStorage.getItem('role') } catch { return '' } })()
  if (!token) return <Navigate to="/" replace />
  if (allowOnly && role !== allowOnly) return <Navigate to="/" replace />
  if (roleDenied && role === roleDenied) {
    return <Navigate to="/" replace />
  }
  return children
}
