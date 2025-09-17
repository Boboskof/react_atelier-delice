import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import httpClient from '../_services/clientService.js'

export default function UpdateEmploye() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', poste: '', telephonePro: '', adressePro: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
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

  async function fetchEmploye() {
    setError('')
    setLoading(true)
    try {
      const base = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
      const { data } = await httpClient.get(`${base}/${id}`)
      setForm({
        prenom: data?.prenom || '',
        nom: data?.nom || '',
        email: data?.email || '',
        poste: data?.poste || '',
        telephonePro: data?.telephonePro || '',
        adressePro: data?.adressePro || '',
      })
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.response?.data?.message || "Impossible de charger l'employé")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchEmploye() }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const base = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
      await httpClient.put(`${base}/${id}`, form)
      navigate('/listemploye')
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.response?.data?.message || 'Échec de la mise à jour')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen text-white boutique-bg">
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl text-amber-100 mb-6 text-center">Mettre à jour l'employé</h1>
          {loading ? (
            <p className="text-amber-200">Chargement…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="prenom">Prénom</label>
                  <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="nom">Nom</label>
                  <input id="nom" name="nom" value={form.nom} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="block text-sm text-amber-200/80 mb-1">Poste</span>
                  <div className="bg-[#6b2d22]/70 rounded-md p-3 border border-transparent">
                    <div className="grid grid-cols-1 gap-2">
                      {postesDisponibles.map((poste) => (
                        <label key={poste} className="flex items-center gap-2 text-amber-100">
                          <input
                            type="checkbox"
                            name="poste"
                            value={poste}
                            checked={form.poste === poste}
                            onChange={() => setForm((f) => ({ ...f, poste: f.poste === poste ? '' : poste }))}
                            className="h-4 w-4 rounded border-amber-400 text-amber-300 focus:ring-amber-300"
                          />
                          <span>{poste}</span>
                        </label>
                      ))}
                    </div>
                    <p className="text-xs text-amber-200/70 mt-2">Un seul choix possible.</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="telephonePro">Téléphone pro</label>
                  <input id="telephonePro" name="telephonePro" value={form.telephonePro} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="adressePro">Adresse pro</label>
                <input id="adressePro" name="adressePro" value={form.adressePro} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
              </div>
              {error && <div className="text-red-300 text-sm">{error}</div>}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => navigate('/listemploye')} className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition disabled:opacity-60">
                  {saving ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}



