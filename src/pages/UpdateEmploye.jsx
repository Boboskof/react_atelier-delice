// Page d'édition d'un employé (ou du profil admin) avec changement de mot de passe optionnel
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import httpClient from '../_services/clientService.js'

export default function UpdateEmploye() {
  const { id } = useParams()
  const navigate = useNavigate()
  // Formulaire principal (employé)
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', poste: '', telephonePro: '', adressePro: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  // Role courant (admin/employe)
  const currentRole = (() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || '{}')
      return u?.role || localStorage.getItem('role') || ''
    } catch { return '' }
  })()
  // Password change state (intégré au même formulaire)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwdError, setPwdError] = useState('')
  const [pwdSuccess, setPwdSuccess] = useState('')
  // Avatar modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [images, setImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [imagesError, setImagesError] = useState('')
  const [selectedImageId, setSelectedImageId] = useState('')
  const [selectedImageUrl, setSelectedImageUrl] = useState('')
  // Liste des postes autorisés côté back (utilisé par la validation)
  const postesDisponibles = [
    'Chef Pâtissier',
    'Chef Chocolatier',
    'Second Pâtissier',
    'Chef de Partie',
    'Commis',
    'Responsable Boutique',
  ]

  // Mise à jour contrôlée des champs texte
  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  // Chargement des données (employé ou utilisateur selon le rôle courant)
  async function fetchEmploye() {
    setError('')
    setLoading(true)
    try {
      const base = currentRole === 'employe'
        ? (import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes')
        : (import.meta.env.VITE_USER_BASE_PATH || '/user')
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
      const { data } = await httpClient.get(`${base}/${id}`, config)
      setForm({
        prenom: data?.prenom || '',
        nom: data?.nom || '',
        email: data?.email || '',
        poste: data?.poste || '',
        telephonePro: data?.telephonePro || '',
        adressePro: data?.adressePro || '',
      })
      // Pré-remplir l'avatar si dispo (adapte la forme selon le back)
      if (data?.avatar && (data.avatar._id || data.avatar.id)) {
        setSelectedImageId(data.avatar._id || data.avatar.id)
        setSelectedImageUrl(data.avatar.image || data.avatar.name || data.avatar.url || data.avatar.path || data.avatar.src || '')
      } else if (typeof data?.avatar === 'string') {
        // Si la valeur ressemble à une URL/chemin, l'utiliser directement
        if (/(^https?:\/\/)|(^\/)/.test(data.avatar)) {
          setSelectedImageUrl(data.avatar)
        } else {
          // Sinon, tenter de résoudre l'ID via /image/all
          try {
            const { data: allImages } = await httpClient.get('/image/all')
            const arr = Array.isArray(allImages) ? allImages : []
            const img = arr.find((i) => (i?._id || i?.id) === data.avatar)
            if (img) {
              setSelectedImageId(img._id || img.id)
              setSelectedImageUrl(img.image || img.name || '')
            } else {
              setSelectedImageId(data.avatar)
            }
          } catch {}
        }
      }
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.response?.data?.message || "Impossible de charger l'employé")
    } finally {
      setLoading(false)
    }
  }

  // Charger uniquement les avatars dans la modal
  useEffect(() => {
    if (!isModalOpen) return
    let cancelled = false
    async function loadAvatars() {
      try {
        setImagesLoading(true)
        setImagesError('')
        const { data } = await httpClient.get('/image/all')
        const arr = Array.isArray(data) ? data : []
        if (!cancelled) setImages(arr.filter((i) => i && i.avatar === true))
      } catch (e) {
        if (!cancelled) setImagesError(e?.response?.data?.message || e.message || 'Erreur chargement images')
      } finally {
        if (!cancelled) setImagesLoading(false)
      }
    }
    loadAvatars()
    return () => { cancelled = true }
  }, [isModalOpen])

  // Sélection d'une image dans la médiathèque (avatar)
  function handleChooseImage(img) {
    const id = img._id || img.id
    const url = img.image || img.name
    setSelectedImageId((prev) => (prev === id ? '' : id))
    setSelectedImageUrl((prev) => (prev === url ? '' : url))
  }

  // Applique l'avatar choisi via un endpoint dédié
  async function applySelectedAvatar() {
    if (!selectedImageId) return
    try {
      const base = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      // Endpoint dédié avatar (assignation via JSON)
      const { data } = await httpClient.put(`${base}/${id}/assign-avatar`, { avatarId: selectedImageId }, config)
      setIsModalOpen(false)
      // Optionnel: si la réponse renvoie l'employé, on met à jour l'aperçu local
      try {
        const images = Array.isArray(data?.images) ? data.images : []
        const avatarImg = data?.avatar && typeof data.avatar === 'object' ? data.avatar : (images.find((i) => i?.avatar === true) || images.find((i) => (i?._id || i?.id) === selectedImageId))
        const url = (avatarImg && (avatarImg.image || avatarImg.name || avatarImg.url || avatarImg.path || avatarImg.src)) || selectedImageUrl
        if (url) setSelectedImageUrl(url)
      } catch {}
      // Recharger l'employé pour synchroniser l'état
      await fetchEmploye()
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setImagesError(e?.response?.data?.message || 'Échec de la mise à jour de l\'avatar')
    }
  }

  // Montée de page: charger la fiche
  useEffect(() => { fetchEmploye() }, [id])

  // Soumission du formulaire: enregistre les infos, puis le mot de passe si rempli
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setPwdError('')
    setPwdSuccess('')
    setSaving(true)
    try {
      const base = currentRole === 'employe'
        ? (import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes')
        : (import.meta.env.VITE_USER_BASE_PATH || '/user')
      const payload = { ...form }
      // Si l'utilisateur courant est admin, ne pas envoyer les champs spécifiques employé
      if (currentRole !== 'employe') {
        delete payload.poste
        delete payload.telephonePro
        delete payload.adressePro
      }
      // NOTE: L'API ne permet pas avatarImageId dans ce PUT (erreur: "is not allowed").
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
      await httpClient.put(`${base}/${id}`, payload, config)
      // Si les champs mot de passe sont remplis, tenter la mise à jour du mot de passe
      if (oldPassword && newPassword) {
        try {
          await httpClient.put(`/user/${id}/password`, { oldPassword, newPassword }, config)
          setPwdSuccess('Mot de passe mis à jour avec succès')
        } catch (e) {
          try { console.log(e?.response?.data) } catch {}
          setPwdError(e?.response?.data?.message || 'Échec de la mise à jour du mot de passe')
          return // ne pas naviguer si le changement de mot de passe a échoué
        }
      }
      navigate('/employes')
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.response?.data?.message || 'Échec de la mise à jour')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl text-amber-900 font-semibold mb-6 text-center">Mettre à jour l'employé</h1>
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
              {/* Mot de passe (optionnel) juste sous prénom/nom */}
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
              {currentRole === 'employe' && (
                <>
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
                </>
              )}
              {/* Sélecteur d'avatar */}
              {currentRole === 'employe' && (
                <div className="pt-2">
                  <span className="block text-sm text-amber-200 mb-2">Photo de l'employé</span>
                  {selectedImageUrl ? (
                    <div className="flex items-center gap-3">
                      <img src={selectedImageUrl} alt="Avatar sélectionné" className="w-16 h-16 rounded object-cover ring-2 ring-amber-300/70" />
                      <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Changer</button>
                      <button type="button" onClick={() => { setSelectedImageId(''); setSelectedImageUrl('') }} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Retirer</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold">Choisir une photo</button>
                  )}
                  <p className="text-xs text-amber-200/70 mt-2">Choisir une image marquée comme avatar.</p>
                </div>
              )}
              {error && <div className="text-red-300 text-sm">{error}</div>}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => navigate('/employes')} className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition">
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
      {/* Modal médiathèque (avatars) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4" onClick={() => setIsModalOpen(false)}>
          <div className="w-full max-w-4xl bg-[#2a140f] border border-amber-500/20 rounded-xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-[#6b2d22] border-b border-amber-500/20">
              <h2 className="text-amber-100 font-semibold">Médiathèque</h2>
              <button className="text-amber-200 hover:text-amber-100" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>
            <div className="p-4">
              {imagesLoading ? (
                <div className="text-amber-200/80">Chargement des images…</div>
              ) : imagesError ? (
                <div className="text-red-300">{imagesError}</div>
              ) : images.length === 0 ? (
                <div className="text-amber-200/80">Aucun avatar disponible.</div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {images.map((img) => {
                    const id = img._id || img.id
                    const url = img.image || img.name
                    const selected = selectedImageId === id
                    return (
                      <button
                        key={id || url}
                        type="button"
                        onClick={() => handleChooseImage(img)}
                        className={`relative group rounded-lg overflow-hidden ring-1 ${selected ? 'ring-amber-400' : 'ring-amber-500/20'} bg-[#6b2d22]`}
                        title={img.alt || ''}
                      >
                        {url ? (
                          <img src={url} alt={img.alt || 'Image'} className="w-full aspect-[4/3] object-cover object-top" />
                        ) : (
                          <div className="w-full aspect-[4/3] flex items-center justify-center text-amber-200/60">Aperçu indisponible</div>
                        )}
                        {selected && (
                          <div className="absolute inset-0 ring-2 ring-amber-400 pointer-events-none"></div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <div className="px-4 py-3 border-t border-amber-500/20 flex items-center justify-end gap-3">
              <button className="rounded-md border border-amber-500/30 px-4 py-2 text-amber-100 hover:bg-[#6b2d22]" onClick={() => setIsModalOpen(false)}>Annuler</button>
              <button
                className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold disabled:opacity-60"
                disabled={!selectedImageId}
                onClick={applySelectedAvatar}
              >
                Utiliser cette photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



