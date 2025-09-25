import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Accueil from './pages/Accueil.jsx'
import Presentation from './pages/Presentation.jsx'
import Boutique from './pages/Boutique.jsx'
import Register from './pages/Register.jsx'
import Contact from './pages/Contact.jsx'
import AddProduit from './pages/AddProduit.jsx'
import UpdateProduit from './pages/UpdateProduit.jsx'
import ListProduits from './pages/ListProduits.jsx'
import SingleProduit from './pages/SingleProduit.jsx'
import Login from './pages/Login.jsx'
import Mediatheque from './pages/Mediatheque.jsx'
import { Navigate } from 'react-router-dom'
import AddImage from './pages/AddImage.jsx'
import AddEquipe from './pages/AddEquipe.jsx'
import ListEmployes from './pages/ListEmployes.jsx'
import UpdateEmploye from './pages/UpdateEmploye.jsx'
import Panier from './pages/Panier.jsx'
import Profil from './pages/Profil.jsx'
import UpdateUser from './pages/UpdateUser.jsx'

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
          <Route path="/contact" element={<Contact />} />
          <Route path="/delice/:id" element={<SingleProduit />} />
          <Route path="/addproduit" element={<Protected roleDenied="client"><AddProduit /></Protected>} />
          <Route path="/produits" element={<Protected roleDenied="client"><ListProduits /></Protected>} />
          <Route path="/produit/:id" element={<Protected roleDenied="client"><UpdateProduit /></Protected>} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/mediatheque" element={<Protected roleDenied="client"><Mediatheque /></Protected>} />
          <Route path="/addimage" element={<Protected roleDenied="client"><AddImage /></Protected>} />
          <Route path="/addequipe" element={<Protected roleDenied="client"><AddEquipe /></Protected>} />
          <Route path="/employes" element={<Protected roleDenied="client"><ListEmployes /></Protected>} />
          <Route path="/employe/:id" element={<Protected roleDenied="client"><UpdateEmploye /></Protected>} />
          <Route path="/profil" element={<Protected><Profil /></Protected>} />
          <Route path="/profil/edit" element={<Protected><UpdateUser /></Protected>} />
          <Route path="/panier" element={<Panier />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}

export default App

/**
 * Composant Protected
 *
 * Utilisation: <Protected roleDenied="client"> ou <Protected allowOnly="client">
 * - Nécessite un jeton (token) valide dans localStorage, sinon redirige vers '/'.
 * - Si `allowOnly` est fourni, seul ce rôle précis est autorisé; les autres sont redirigés.
 * - Si `roleDenied` est fourni, les utilisateurs avec ce rôle sont bloqués et redirigés.
 * - Si l’accès est autorisé, les enfants (children) sont rendus.
 */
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
