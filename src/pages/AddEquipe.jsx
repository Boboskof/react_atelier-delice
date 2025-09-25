import { useEffect, useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function AddEquipe() {
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', password: '', poste: '', telephonePro: '', adressePro: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  // Médiathèque / avatar
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [images, setImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [imagesError, setImagesError] = useState('')
  const [selectedImageId, setSelectedImageId] = useState('')
  const [selectedImageUrl, setSelectedImageUrl] = useState('')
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

  // Charger la médiathèque (optionnel: seulement à l'ouverture de la modale)
  useEffect(() => {
    if (!isModalOpen) return
    let cancelled = false
    async function load() {
      try {
        setImagesLoading(true)
        setImagesError('')
        const { data } = await httpClient.get('/image/all')
        if (!cancelled) {
          const arr = Array.isArray(data) ? data : []
          // Filtrer uniquement les avatars
          setImages(arr.filter((i) => i && i.avatar === true))
        }
      } catch (e) {
        if (!cancelled) setImagesError(e?.response?.data?.message || e.message || 'Erreur chargement images')
      } finally {
        if (!cancelled) setImagesLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [isModalOpen])

  function handleChooseImage(img) {
    const id = img._id || img.id
    const url = img.image || img.name
    setSelectedImageId((prev) => (prev === id ? '' : id))
    setSelectedImageUrl((prev) => (prev === url ? '' : url))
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
        // Champ optionnel côté back: adapte la clé si besoin (ex: avatarImage, imageId, photoId...)
        // avatarImageId: selectedImageId || undefined,
      }
      await httpClient.post(path, payload)
      setSuccess('Employé ajouté avec succès.')
      setForm({ prenom: '', nom: '', email: '', password: '', poste: '', telephonePro: '', adressePro: '' })
      setSelectedImageId('')
      setSelectedImageUrl('')
    } catch (err) {
      try { console.log(err?.response?.data) } catch {}
      setError(err?.response?.data?.message || "Erreur lors de l'ajout")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl md:text-4xl text-amber-900 font-semibold mb-6 text-center">Ajouter un membre de l'équipe</h1>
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

            {/* Sélecteur d'avatar depuis la médiathèque */}
            {/* <div className="pt-2">
              <span className="block text-sm text-amber-200 mb-2">Photo de l'employé (optionnel)</span>
              {selectedImageUrl ? (
                <div className="flex items-center gap-3">
                  <img src={selectedImageUrl} alt="Avatar sélectionné" className="w-16 h-16 rounded object-cover ring-2 ring-amber-300/70" />
                  <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Changer</button>
                  <button type="button" onClick={() => { setSelectedImageId(''); setSelectedImageUrl('') }} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Retirer</button>
                </div>
              ) : (
                <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold">Choisir une photo</button>
              )}
              <p className="text-xs text-amber-200/70 mt-2">La photo sélectionnée sera liée à la fiche employé.</p>
            </div> */}

            {error && <div className="text-red-300 text-sm">{error}</div>}
            {success && <div className="text-green-300 text-sm">{success}</div>}

            <button type="submit" disabled={loading} className="btn-gouttes w-full bg-[#a74934] hover:bg-[#b85742] disabled:opacity-60 text-white rounded-lg px-4 py-2.5 mt-2">
              {loading ? 'Ajout en cours…' : "Ajouter l'employé"}
            </button>
          </form>
        </div>
      </div>

      {/* Modal médiathèque */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4" onClick={() => setIsModalOpen(false)}>
          <div className="w-full max-w-4xl bg-[#2a140f] border border-amber-500/20 rounded-xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-[#6b2d22] border-b border-amber-500/20">
              <h2 className="text-amber-900 font-semibold">Médiathèque</h2>
              <button className="text-amber-200 hover:text-amber-100" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>
            <div className="p-4">
              {imagesLoading ? (
                <div className="text-amber-200/80">Chargement des images…</div>
              ) : imagesError ? (
                <div className="text-red-300">{imagesError}</div>
              ) : images.length === 0 ? (
                <div className="text-amber-200/80">Aucune image disponible. Ajoutez des images dans la Médiathèque.</div>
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
                onClick={() => setIsModalOpen(false)}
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


