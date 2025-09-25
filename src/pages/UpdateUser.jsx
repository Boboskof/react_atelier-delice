// Page d'édition du profil pour le rôle client (sans champs pro ni avatar)
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import httpClient from '../_services/clientService.js'

export default function UpdateUser() {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', telephone: '', adresse: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pwdError, setPwdError] = useState('')
  const [pwdSuccess, setPwdSuccess] = useState('')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}')
      const id = u?._id || u?.id || ''
      setUserId(id)
    } catch {}
  }, [])

  useEffect(() => {
    if (!userId) { setLoading(false); return }
    let cancelled = false
    async function load() {
      setError('')
      setLoading(true)
      try {
        const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
        const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
        const { data } = await httpClient.get(`/user/${userId}`, config)
        const user = data?.user || data || {}
        if (!cancelled) {
          setForm({
            prenom: user?.prenom || '',
            nom: user?.nom || '',
            email: user?.email || '',
            telephone: user?.telephone || '',
            adresse: user?.adresse || '',
          })
        }
      } catch (e) {
        try { console.log(e?.response?.data || e) } catch {}
        const msg = e?.translatedMessage || e?.response?.data?.message || 'Impossible de charger le profil'
        if (!cancelled) setError(msg)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [userId])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setPwdError('')
    setPwdSuccess('')
    setSaving(true)
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
      await httpClient.put(`/user/${userId}`, { ...form }, config)
      if (oldPassword && newPassword) {
        try {
          await httpClient.put(`/user/${userId}/password`, { oldPassword, newPassword }, config)
          setPwdSuccess('Mot de passe mis à jour avec succès')
        } catch (e) {
          try { console.log(e?.response?.data) } catch {}
          setPwdError(e?.translatedMessage || e?.response?.data?.message || 'Échec de la mise à jour du mot de passe')
          return
        }
      }
      navigate('/profil')
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.translatedMessage || e?.response?.data?.message || 'Échec de la mise à jour')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl text-amber-900 font-semibold mb-6 text-center">Modifier mon profil</h1>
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
              {/* Mot de passe (optionnel) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="oldPassword">Mot de passe actuel</label>
                  <input id="oldPassword" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="newPassword">Nouveau mot de passe</label>
                  <input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
              </div>
              {pwdError && <div className="text-red-300 text-sm">{pwdError}</div>}
              {pwdSuccess && <div className="text-green-300 text-sm">{pwdSuccess}</div>}
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="telephone">Téléphone</label>
                  <input id="telephone" name="telephone" value={form.telephone} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="adresse">Adresse</label>
                  <input id="adresse" name="adresse" value={form.adresse} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
              </div>
              {error && <div className="text-red-300 text-sm">{error}</div>}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => navigate('/profil')} className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition">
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


