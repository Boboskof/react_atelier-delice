import { useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function AddEquipe() {
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', password: '', poste: '', telephonePro: '', adressePro: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const postesDisponibles = [
    'Chef Pâtissier',
    'Chef Chocolatier',
    'Second Pâtissier',
    'Chef de Partie',
    'Commis',
    'Responsable Boutique',
  ]

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.prenom || !form.nom || !form.email || !form.password) {
      setError('Prénom, Nom, Email et Mot de passe sont requis.')
      return
    }
    try {
      setLoading(true)
      // Adapter l'endpoint à ton back
      const path = import.meta.env.VITE_ADD_EMPLOYEE_PATH || '/user/register'
      const payload = {
        prenom: form.prenom,
        nom: form.nom,
        email: form.email,
        password: form.password,
        role: 'employe',
        poste: form.poste,
        telephonePro: form.telephonePro,
        adressePro: form.adressePro,
      }
      await httpClient.post(path, payload)
      setSuccess('Employé ajouté avec succès.')
      setForm({ prenom: '', nom: '', email: '', password: '', poste: '', telephonePro: '', adressePro: '' })
    } catch (err) {
      try { console.log(err?.response?.data) } catch {}
      setError(err?.response?.data?.message || "Erreur lors de l'ajout")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen text-white boutique-bg">
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10 mask-palette-hole">
          <h1 className="font-fredoka text-3xl text-amber-100 mb-6 text-center">Ajouter un membre de l'équipe</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-amber-200 mb-1" htmlFor="prenom">Prénom</label>
                <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Jean" />
              </div>
              <div>
                <label className="block text-sm text-amber-200 mb-1" htmlFor="nom">Nom</label>
                <input id="nom" name="nom" value={form.nom} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Dupont" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-amber-200 mb-1" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="jean.dupont@example.com" />
            </div>
            <div>
              <label className="block text-sm text-amber-200 mb-1" htmlFor="password">Mot de passe</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="••••••••" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm text-amber-200 mb-1">Poste</span>
                <div className="bg-[#6b2d22]/70 rounded-md p-3 border border-transparent">
                  <div className="grid grid-cols-1 gap-2">
                    {postesDisponibles.map((poste) => (
                      <label key={poste} className="flex items-center gap-2 text-amber-100">
                        <input
                          type="checkbox"
                          name="poste"
                          value={poste}
                          checked={form.poste === poste}
                          onChange={() =>
                            setForm((f) => ({ ...f, poste: f.poste === poste ? '' : poste }))
                          }
                          className="h-4 w-4 rounded border-amber-400 text-amber-300 focus:ring-amber-300"
                        />
                        <span>{poste}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-amber-200 mt-2">Un seul choix possible.</p>
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200 mb-1" htmlFor="telephonePro">Téléphone pro</label>
                <input id="telephonePro" name="telephonePro" value={form.telephonePro} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="01 23 45 67 89" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-amber-200 mb-1" htmlFor="adressePro">Adresse pro</label>
              <input id="adressePro" name="adressePro" value={form.adressePro} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22]/70 text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="12 Rue de Paris, 75000 Paris" />
            </div>

            {error && <div className="text-red-300 text-sm">{error}</div>}
            {success && <div className="text-green-300 text-sm">{success}</div>}

            <button type="submit" disabled={loading} className="btn-gouttes w-full bg-[#a74934] hover:bg-[#b85742] disabled:opacity-60 text-white rounded-lg px-4 py-2.5 mt-2">
              {loading ? 'Ajout en cours…' : "Ajouter l'employé"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}


