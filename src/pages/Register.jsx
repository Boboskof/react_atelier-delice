import { useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function Register() {
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', password: '', confirm: '', adresse: '', telephone: '', cgu: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const signupPath = import.meta.env.VITE_SIGNUP_PATH || '/user/new'

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.prenom || !form.nom || !form.email || !form.password || !form.confirm || !form.adresse || !form.telephone) {
      setError('Veuillez compléter tous les champs requis.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (!form.cgu) {
      setError("Veuillez accepter les conditions d’utilisation.")
      return
    }
    try {
      setLoading(true)
      const payload = {
        prenom: form.prenom,
        nom: form.nom,
        email: form.email,
        password: form.password,
        role: 'client',
        adresse: form.adresse,
        telephone: form.telephone,
      }
      await httpClient.post(signupPath, payload)
      setSuccess('Compte créé avec succès. Vous pouvez vous connecter.')
      setForm({ prenom: '', nom: '', email: '', password: '', confirm: '', adresse: '', telephone: '', cgu: false })
    } catch (err) {
      const msg = err?.response?.data?.message || "Une erreur est survenue lors de l’inscription."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#472017] to-[#2a140f] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(80px 60px at 20% 15%, rgba(255,180,120,0.06), transparent 60%)," +
            "radial-gradient(100px 80px at 80% 35%, rgba(255,210,150,0.05), transparent 60%)," +
            "radial-gradient(120px 90px at 30% 80%, rgba(255,140,120,0.05), transparent 60%)",
        }}
      />
      <div className="relative max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#7a3326]/40 wood-texture sweets-splats border border-amber-500/20 rounded-2xl p-6 shadow-2xl shadow-black/30">
          <h1 className="font-fredoka text-3xl text-amber-100 mb-6 text-center">Créer un compte</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="prenom">Prénom</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-3.5 0-6 1.8-6 4v1h12v-1c0-2.2-2.5-4-6-4z"/></svg>
                  <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Jean" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="nom">Nom</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-3.5 0-6 1.8-6 4v1h12v-1c0-2.2-2.5-4-6-4z"/></svg>
                  <input id="nom" name="nom" value={form.nom} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Dupont" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="telephone">Téléphone</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.7 3.2 3.9 5.3 7.2 7.1l1.9-1.9c.3-.3.8-.4 1.2-.2 1 .4 2 .6 3.1.6.7 0 1.2.5 1.2 1.2V20c0 1.1-.9 2-2 2C9.8 22 2 14.2 2 4c0-1.1.9-2 2-2h1.4c.7 0 1.2.5 1.2 1.2 0 1.1.2 2.1.6 3.1.2.4.1.9-.2 1.2l-1.4 1.3z"/></svg>
                  <input id="telephone" name="telephone" value={form.telephone} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="06 12 34 56 78" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="adresse">Adresse</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.7 2 6 4.7 6 8c0 5 6 12 6 12s6-7 6-12c0-3.3-2.7-6-6-6zm0 8.5c-1.4 0-2.5-1.1-2.5-2.5S10.6 5.5 12 5.5 14.5 6.6 14.5 8 13.4 10.5 12 10.5z"/></svg>
                  <input id="adresse" name="adresse" value={form.adresse} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="12 Rue de Paris, 75000 Paris" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm text-amber-200/80 mb-1" htmlFor="email">Email</label>
              <div className="relative">
                <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>
                <input id="email" type="email" name="email" value={form.email} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="vous@exemple.com" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="password">Mot de passe</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-6h-1V9a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-8-2a3 3 0 1 1 6 0v2H10V9z"/></svg>
                  <input id="password" type="password" name="password" value={form.password} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus-border-transparent px-3 py-2" placeholder="••••••••" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="confirm">Confirmer</label>
                <div className="relative">
                  <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-6h-1V9a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-8-2a3 3 0 1 1 6 0v2H10V9z"/></svg>
                  <input id="confirm" type="password" name="confirm" value={form.confirm} onChange={handleChange} className="w-full pl-8 rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus-border-transparent px-3 py-2" placeholder="••••••••" />
                </div>
              </div>
            </div>
            <label className="flex items-center gap-2 text-amber-200/90 text-sm">
              <input type="checkbox" name="cgu" checked={form.cgu} onChange={handleChange} className="accent-amber-300" />
              J’accepte les conditions d’utilisation
            </label>

            {error && <div className="text-red-300 text-sm">{error}</div>}
            {success && <div className="text-green-300 text-sm">{success}</div>}

            <button type="submit" disabled={loading} className="btn-gouttes w-full bg-[#a74934] hover:bg-[#b85742] disabled:opacity-60 text-white rounded-lg px-4 py-2.5 mt-2">
              {loading ? 'Création du compte…' : 'Créer mon compte'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

