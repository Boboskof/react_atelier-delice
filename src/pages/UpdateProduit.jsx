import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import httpClient from '../_services/clientService.js'

export default function UpdateProduit() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Etat du formulaire de mise à jour produit
  const [form, setForm] = useState({
    nom: '',
    description: '',
    prixHT: '',
    stock: '',
    categorieId: '',
    compositions: '',
    allergenes: '',
  })
  // Catégories et états généraux
  const [categories, setCategories] = useState([])
  const [catError, setCatError] = useState('')
  const [initialCategoryLabel, setInitialCategoryLabel] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Modal Médiathèque (pâtisserie): chargement/sélection d'images
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [images, setImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [imagesError, setImagesError] = useState('')
  const [selectedImageId, setSelectedImageId] = useState('')
  const [selectedImageUrl, setSelectedImageUrl] = useState('')
  const [currentProductImageIds, setCurrentProductImageIds] = useState([])

  // Règles d'accès: admin ou postes Chef/Second
  const role = (() => { try { return localStorage.getItem('role') || '' } catch { return '' } })()
  const user = (() => { try { return JSON.parse(localStorage.getItem('user')) || null } catch { return null } })()
  const storedPoste = (() => { try { return localStorage.getItem('poste') || '' } catch { return '' } })()
  const poste = (typeof storedPoste === 'string' && storedPoste) ? storedPoste : ((user && typeof user.poste === 'string') ? user.poste : '')
  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}+/gu, '')
  const p = norm(poste)
  const isChefOrSecond = p === 'chef patissier' || p === 'second patissier'
  const isAuthorized = role === 'admin' || isChefOrSecond

  // Mise à jour générique des champs du formulaire
  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  // Charger le produit courant + pré-remplir le formulaire et l'image
  async function loadProduit() {
    setLoading(true)
    setError('')
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      const base = import.meta.env.VITE_PRODUITS_BASE_PATH || '/produit'
      const { data } = await httpClient.get(`${base}/${id}`, config)
      const p = data?.produit || data
      setForm({
        nom: p?.nom || '',
        description: p?.description || '',
        prixHT: typeof p?.prixHT === 'number' ? String(p.prixHT) : (p?.prixHT || ''),
        stock: typeof p?.stock === 'number' ? String(p.stock) : (p?.stock || ''),
        categorieId: p?.categorieId || p?.categorie || '',
        compositions: Array.isArray(p?.compositions) ? p.compositions.join(', ') : (p?.compositions || ''),
        allergenes: p?.allergenes || '',
      })
      // Tenter de déterminer le libellé de la catégorie existante
      try {
        const catObj = Array.isArray(p?.categories) && p.categories.length > 0 ? p.categories[0] : null
        const label = catObj ? (catObj.nom || catObj.name || catObj.libelle || catObj.label || catObj.titre || catObj.title || catObj.slug || '') : ''
        setInitialCategoryLabel(label || '')
      } catch {}
      // Conserver les IDs des images déjà liées pour ne pas les reproposer
      try {
        const ids = Array.isArray(p?.images) ? p.images.map((im) => (im?._id || im?.id)).filter(Boolean) : []
        setCurrentProductImageIds(ids.map(String))
      } catch {}
      // Préremplissage image produit (depuis champ direct ou résolution par ID via /image/all)
      if (p?.image && (p.image._id || p.image.id)) {
        setSelectedImageId(p.image._id || p.image.id)
        setSelectedImageUrl(p.image.image || p.image.name || p.image.url || p.image.path || p.image.src || '')
      } else if (typeof p?.image === 'string') {
        if (/(^https?:\/\/)|(^\/)/.test(p.image)) {
          setSelectedImageUrl(p.image)
        } else {
          try {
            const { data: allImages } = await httpClient.get('/image/all')
            const arr = Array.isArray(allImages) ? allImages : []
            const img = arr.find((i) => (i?._id || i?.id) === p.image)
            if (img) {
              setSelectedImageId(img._id || img.id)
              setSelectedImageUrl(img.image || img.name || '')
            }
          } catch {}
        }
      } else if (Array.isArray(p?.images) && p.images.length > 0) {
        // Si pas de champ unique `image`, utiliser la première image liée au produit
        const first = p.images[0]
        const fid = first?._id || first?.id || (typeof first === 'string' ? first : '')
        const furl = first?.image || first?.name || first?.url || first?.path || first?.src || ''
        if (fid || furl) {
          if (fid) setSelectedImageId(fid)
          if (furl) {
            setSelectedImageUrl(furl)
          } else if (fid) {
            // Résoudre l'URL via /image/all si seule l'ID est présente
            try {
              const { data: allImages } = await httpClient.get('/image/all')
              const arr = Array.isArray(allImages) ? allImages : []
              const img = arr.find((i) => (i?._id || i?.id) === fid)
              if (img) setSelectedImageUrl(img.image || img.name || img.url || img.path || img.src || '')
            } catch {}
          }
        }
      }
    } catch (e) {
      setError(e?.response?.data?.message || 'Impossible de charger le produit')
    } finally {
      setLoading(false)
    }
  }

  // Charger les catégories (affichage lisible)
  async function loadCategories() {
    try {
      setCatError('')
      const path = import.meta.env.VITE_CATEGORIES_PATH || '/categorie/all'
      const { data } = await httpClient.get(path)
      setCategories(Array.isArray(data) ? data : [])
    } catch (e) {
      setCatError(e?.response?.data?.message || 'Impossible de charger les catégories')
    }
  }

  useEffect(() => { loadProduit() }, [id])
  useEffect(() => { loadCategories() }, [])

  // Empêcher le scroll de fond quand la modale est ouverte
  useEffect(() => {
    if (isModalOpen) {
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = previousOverflow
      }
    }
  }, [isModalOpen])

  // Charger les images dans la modal en filtrant:
  // - pas d'images avatar
  // - pas d'images déjà associées au produit
  // - privilégier section/tags pâtisserie quand présent
  useEffect(() => {
    if (!isModalOpen) return
    let cancelled = false
    async function loadImages() {
      try {
        setImagesLoading(true)
        setImagesError('')
        const { data } = await httpClient.get('/image/all')
        const arr = Array.isArray(data) ? data : []
        const existingSet = new Set((currentProductImageIds || []).map(String))
        const filtered = arr.filter((i) => {
          if (!i) return false
          // Ne pas afficher les images marquées comme avatar
          if (i.avatar === true) return false
          // Ne pas afficher les images déjà associées au produit
          const imgId = String(i?._id || i?.id || '')
          if (imgId && existingSet.has(imgId)) return false
          return true // fallback: montrer tout si pas d’étiquette
        })
        if (!cancelled) setImages(filtered)
      } catch (e) {
        if (!cancelled) setImagesError(e?.response?.data?.message || e.message || 'Erreur chargement images')
      } finally {
        if (!cancelled) setImagesLoading(false)
      }
    }
    loadImages()
    return () => { cancelled = true }
  }, [isModalOpen])

  // Sélection/désélection d'une image candidate dans la modal
  function handleChooseImage(img) {
    const id = img._id || img.id
    const url = img.image || img.name
    setSelectedImageId((prev) => (prev === id ? '' : id))
    setSelectedImageUrl((prev) => (prev === url ? '' : url))
  }

  // Appliquer l'image sélectionnée au produit via endpoint dédié
  async function applySelectedImage() {
    if (!selectedImageId) return
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
      // Essayer plusieurs endpoints selon le router réel
      // Endpoint confirmé: app.use('/produit', produitRouter) + router.put('/produit/add/:id')
      await httpClient.put(`/produit/add/${id}`, { images: [selectedImageId] }, config)
      setIsModalOpen(false)
      await loadProduit()
    } catch (e) {
      setImagesError(e?.response?.data?.message || 'Échec de l\'assignation de l\'image')
    }
  }

  // Retirer l'image courante du produit via router.delete('/produits/remove/:id')
  async function removeCurrentImage() {
    const imageIdToRemove = selectedImageId || (currentProductImageIds && currentProductImageIds[0]) || ''
    if (!imageIdToRemove) return
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const baseConfig = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token }, data: { images: [imageIdToRemove] } } : { data: { images: [imageIdToRemove] } }
      // Endpoint confirmé: router.delete('/produit/remove/:id')
      await httpClient.delete(`/produit/remove/${id}`, baseConfig)
      setSelectedImageId('')
      setSelectedImageUrl('')
      await loadProduit()
    } catch (e) {
      setImagesError(e?.response?.data?.message || 'Échec du retrait de l\'image')
    }
  }

  // Enregistrer les champs principaux du produit (hors assignation image)
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}`, 'x-access-token': token } } : undefined
      const base = import.meta.env.VITE_PRODUITS_BASE_PATH || '/produit'
      const payload = {
        nom: form.nom,
        description: form.description,
        prixHT: parseFloat(form.prixHT) || 0,
        stock: parseInt(form.stock) || 0,
        categorieId: form.categorieId || undefined,
      }
      if (form.allergenes) payload.allergenes = form.allergenes
      if (form.compositions) {
        const arr = Array.isArray(form.compositions)
          ? form.compositions
          : String(form.compositions)
              .split(/[\n,]/)
              .map((s) => s.trim())
              .filter(Boolean)
        if (arr.length > 0) payload.compositions = arr
      }
      await httpClient.put(`${base}/${id}`, payload, config)
      navigate('/boutique')
    } catch (e) {
      setError(e?.response?.data?.message || 'Échec de la mise à jour du produit')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl text-amber-900 font-semibold mb-6 text-center">Modifier le produit</h1>
          {!isAuthorized ? (
            <div className="text-center">
              <p className="text-amber-200 mb-4">Accès restreint. Seuls Admin, Chef Pâtissier ou Second Pâtissier peuvent modifier un produit.</p>
              <a href="/produits" className="inline-flex items-center gap-2 rounded-md bg-[#6b2d22] hover:bg-[#814133] px-4 py-2 text-amber-100 font-semibold transition">Retour à la liste</a>
            </div>
          ) : loading ? (
            <p className="text-amber-200">Chargement…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <div className="text-red-300 text-sm">{error}</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="nom">Nom</label>
                  <input id="nom" name="nom" value={form.nom} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="categorieId">Catégorie</label>
                  {initialCategoryLabel && (
                    <p className="text-xs text-amber-200/70 mb-1">Catégorie actuelle: <span className="text-amber-100">{initialCategoryLabel}</span></p>
                  )}
                  <select
                    id="categorieId"
                    name="categorieId"
                    value={form.categorieId}
                    onChange={handleChange}
                    className="w-full rounded-md bg-[#6b2d22] text-amber-50 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((cat) => {
                      const isString = typeof cat === 'string'
                      const id = !isString ? (cat._id || cat.id || cat.value || cat.code) : cat
                      const label = isString
                        ? cat
                        : (cat.nom || cat.name || cat.libelle || cat.label || cat.titre || cat.title || cat.slug || String(id))
                      const value = id || label
                      return (
                        <option key={String(value)} value={String(value)}>{label}</option>
                      )
                    })}
                  </select>
                  {catError && <p className="text-sm text-red-300 mt-1">{catError}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="description">Description</label>
                <textarea id="description" name="description" rows={4} value={form.description} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="compositions">Compositions</label>
                  <textarea id="compositions" name="compositions" rows={3} value={form.compositions} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Liste séparée par virgules ou lignes" />
                  <p className="text-xs text-amber-200/60 mt-1">Séparez par virgules ou retours à la ligne.</p>
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="allergenes">Allergènes</label>
                  <input id="allergenes" name="allergenes" value={form.allergenes} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" placeholder="Gluten, œufs, lait..." />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="prixHT">Prix HT (€)</label>
                  <input id="prixHT" name="prixHT" type="number" step="0.01" min="0" value={form.prixHT} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm text-amber-200/80 mb-1" htmlFor="stock">Stock</label>
                  <input id="stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                </div>
                <div className="pt-6 md:pt-0">
                  <span className="block text-sm text-amber-200 mb-2">Photo du produit</span>
                  {selectedImageUrl ? (
                    <div className="flex items-center gap-3">
                      <img src={selectedImageUrl} alt="Image sélectionnée" className="w-16 h-16 rounded object-cover object-center ring-2 ring-amber-300/70" />
                      <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Changer</button>
                      <button type="button" onClick={removeCurrentImage} className="rounded-md border border-amber-500/30 px-3 py-2 text-amber-100 hover:bg-[#6b2d22]">Retirer</button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setIsModalOpen(true)} className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold">Ajouter une photo</button>
                  )}
                  <p className="text-xs text-amber-200/70 mt-2">Choisir une image depuis la médiathèque (section pâtisserie).</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => navigate('/boutique')} className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition">Annuler</button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition disabled:opacity-60">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Modal médiathèque (pâtisserie) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4" onClick={() => setIsModalOpen(false)}>
          <div className="w-full max-w-4xl bg-[#2a140f] border border-amber-500/20 rounded-xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 bg-[#6b2d22] border-b border-amber-500/20">
              <h2 className="text-amber-100 font-semibold">Médiathèque · Pâtisserie</h2>
              <button className="text-amber-200 hover:text-amber-100" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>
            <div className="p-4">
              {imagesLoading ? (
                <div className="text-amber-200/80">Chargement des images…</div>
              ) : imagesError ? (
                <div className="text-red-300">{imagesError}</div>
              ) : images.length === 0 ? (
                <div className="text-amber-200/80">Aucune image disponible.</div>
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
                          <img src={url} alt={img.alt || 'Image'} className="w-full aspect-[3/4] object-cover object-center" />
                        ) : (
                          <div className="w-full aspect-[3/4] flex items-center justify-center text-amber-200/60">Aperçu indisponible</div>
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
              <button className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold disabled:opacity-60" disabled={!selectedImageId} onClick={applySelectedImage}>Utiliser cette photo</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


