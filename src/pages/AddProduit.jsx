import { useEffect, useState } from 'react'
 
import httpClient from '../_services/clientService.js'
import { useNavigate } from 'react-router-dom'

export default function AddProduit() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    nom: '',
    description: '',
    prix: '',
    categorie: '',
    stock: '',
    allergenes: '',
    compositions: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [categories, setCategories] = useState([])
  const [catError, setCatError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadCategories() {
      try {
        setCatError('')
        const path = import.meta.env.VITE_CATEGORIES_PATH || '/categorie/all'
        const { data } = await httpClient.get(path)
        if (!cancelled) setCategories(Array.isArray(data) ? data : [])
      } catch (e) {
        if (!cancelled) setCatError(e?.response?.data?.message || 'Impossible de charger les catégories')
      }
    }
    loadCategories()
    return () => { cancelled = true }
  }, [])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  function handleChooseImage(img) {
    const url = img?.image || img?.name || ''
    // Plus de gestion d'ID côté ajout produit
    setSelectedImageUrl((prev) => (prev === url ? '' : url))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      // Adapter le payload au back: utiliser uniquement prixHT
      const prixNumber = parseFloat(form.prix) || 0
      const stockNumber = parseInt(form.stock) || 0
      const { prix: _ignoredPrix, categorie: cat } = form
      const payload = {
        nom: form.nom,
        description: form.description,
        prixHT: prixNumber,
        stock: stockNumber,
      }
      if (cat) payload.categorieId = cat
      if (form.allergenes) {
        const allergenesArray = Array.isArray(form.allergenes)
          ? form.allergenes
          : String(form.allergenes)
              .split(/[\n,]/)
              .map((s) => s.trim())
              .filter(Boolean)
        if (allergenesArray.length > 0) payload.allergenes = allergenesArray
      }
      if (form.compositions) {
        const compositionsArray = Array.isArray(form.compositions)
          ? form.compositions
          : String(form.compositions)
              .split(/[\n,]/)
              .map((s) => s.trim())
              .filter(Boolean)
        if (compositionsArray.length > 0) payload.compositions = compositionsArray
      }
      // Adapter l'endpoint selon ton back
      const path = import.meta.env.VITE_ADD_PRODUCT_PATH || '/produit/new'
      console.log('[AddProduit] Submit payload:', payload)
      console.log('[AddProduit] Endpoint:', path)
      
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      if (!token) {
        setError('Token manquant. Veuillez vous reconnecter.')
        return
      }
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-access-token': token,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      }
      console.log('[AddProduit] Request headers:', config.headers)
      await httpClient.post(path, payload, config)
      setSuccess('Produit ajouté avec succès.')
      setForm({
        nom: '',
        description: '',
        prix: '',
        categorie: '',
        stock: '',
        allergenes: '',
        compositions: ''
      })

      setTimeout(() => navigate('/produits'), 2000)
    } catch (e) {
      try {
        console.error('[AddProduit] Error response:', {
          status: e?.response?.status,
          data: e?.response?.data,
          headers: e?.response?.headers,
        })
      } catch {}
      const apiMessage = typeof e?.response?.data === 'string'
        ? e.response.data
        : (e?.response?.data?.message || e?.message)
      setError(apiMessage || 'Échec de l\'ajout du produit')
    } finally {
      setLoading(false)
    }
  }

  

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <header className="mb-8">
            <h1 className="font-fredoka text-3xl md:text-4xl text-amber-900 font-semibold text-center">Ajouter un produit</h1>
            <p className="text-amber-200/80 text-center mt-2">Créez un nouveau produit pour la boutique</p>
          </header>

          {error && <div className="text-red-300 text-sm mb-4 p-3 bg-red-900/20 rounded-md">{error}</div>}
          {success && <div className="text-green-300 text-sm mb-4 p-3 bg-green-900/20 rounded-md">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="nom">Nom du produit *</label>
                <input
                  id="nom"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                  placeholder="Ex: Tarte aux fraises"
                />
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="categorie">Catégorie *</label>
                <select
                  id="categorie"
                  name="categorie"
                  value={form.categorie}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md bg-[#6b2d22] text-amber-50 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => {
                    const isString = typeof cat === 'string'
                    const id = !isString ? (cat._id || cat.id || cat.value || cat.code) : cat
                    const label = isString
                      ? cat
                      : (
                          cat.nom || cat.name || cat.libelle || cat.label || cat.titre || cat.title || cat.slug || String(id)
                        )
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
              <label className="block text-sm text-amber-200/80 mb-1" htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                placeholder="Décrivez le produit, ses saveurs, sa texture..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="prix">Prix (€) *</label>
                <input
                  id="prix"
                  name="prix"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prix}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                  placeholder="12.50"
                />
              </div>
              <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="stock">Stock *</label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                  placeholder="10"
                />
              </div>
              {/* <div>
                <label className="block text-sm text-amber-200/80 mb-1" htmlFor="imageUrl">URL de l'image</label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="url"
                  value={form.imageUrl}
                  onChange={handleChange}
                  className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                  placeholder="https://..."
                />
              </div> */}
            </div>

            

            <div>
              <label className="block text-sm text-amber-200/80 mb-1" htmlFor="compositions">Compositions</label>
              <textarea
                id="compositions"
                name="compositions"
                value={form.compositions}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                placeholder="Couches, ganache, inserts, décorations..."
              />
            </div>

            <div>
              <label className="block text-sm text-amber-200/80 mb-1" htmlFor="allergenes">Allergènes</label>
              <input
                id="allergenes"
                name="allergenes"
                value={form.allergenes}
                onChange={handleChange}
                className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
                placeholder="Gluten, œufs, lait, fruits à coque..."
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate('/boutique')}
                className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-6 py-2 text-white font-semibold transition disabled:opacity-60"
              >
                {loading ? 'Ajout en cours...' : 'Ajouter le produit'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
