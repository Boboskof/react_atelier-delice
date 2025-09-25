import { useEffect, useMemo, useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function ListProduits() {
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState('')

  async function fetchProduits() {
    setError('')
    setLoading(true)
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      const candidates = [
        import.meta.env.VITE_GET_PRODUITS_PATH,
        '/produit/all',
        '/produits/all',
        '/produits',
        '/produit/get-all',
        '/produit/list',
        '/produit?all=true',
      ].filter(Boolean)
      let data
      let lastError
      for (const path of candidates) {
        try {
          console.log('[ListProduits] Try endpoint:', path)
          const res = await httpClient.get(path, config)
          data = res.data
          break
        } catch (e) {
          lastError = e
          try { console.warn('[ListProduits] Failed endpoint:', path, e?.response?.status, e?.response?.data) } catch {}
        }
      }
      if (!data) throw lastError || new Error('Aucun endpoint de produits valide')
      setProduits(Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []))
    } catch (e) {
      // logs détaillés pour debugging
      console.error('fetchProduits error:', e)
      console.error('response:', e?.response)
      console.error('response data:', e?.response?.data)
      console.error('response status:', e?.response?.status)

      // message utilisateur plus clair
      const serverMessage = e?.response?.data?.message || e?.message || 'Erreur serveur'
      const serverErrorDetails = e?.response?.data?.error || e?.response?.data || null

      setError(serverMessage + (serverErrorDetails ? ` — Détails: ${JSON.stringify(serverErrorDetails)}` : ''))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProduits()
  }, [])

  // Chargement catégories pour noms lisibles
  async function fetchCategories() {
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      const catPath = import.meta.env.VITE_CATEGORIES_PATH || '/categorie/all'
      const { data } = await httpClient.get(catPath, config)
      setCategories(Array.isArray(data) ? data : [])
    } catch (e) {
      // Non bloquant
    }
  }

  useEffect(() => { fetchCategories() }, [])

  async function deleteProduit(id) {
    if (!id) return
    const prod = (produits || []).find((p) => (p?._id || p?.id) === id)
    const name = prod?.nom || 'ce produit'
    const ok = window.confirm(`Supprimer définitivement ${name} ?`)
    if (!ok) return
    try {
      setDeletingId(id)
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      const candidates = [
        import.meta.env.VITE_DELETE_PRODUIT_PATH && (import.meta.env.VITE_DELETE_PRODUIT_PATH.replace(/:id/, id)),
        `/produit/delete/${id}`,
        `/produits/delete/${id}`,
        `/produit/${id}`,
        `/produits/${id}`,
      ].filter(Boolean)
      let success = false
      let lastErr
      for (const path of candidates) {
        try {
          await httpClient.delete(path, config)
          success = true
          break
        } catch (e) {
          lastErr = e
          try { console.warn('[ListProduits] delete failed on', path, e?.response?.status, e?.response?.data) } catch {}
        }
      }
      if (!success) throw lastErr || new Error('Échec suppression')
      setProduits((prev) => (Array.isArray(prev) ? prev.filter((p) => (p?._id || p?.id) !== id) : prev))
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || 'Échec de la suppression'
      alert(msg)
    } finally {
      setDeletingId('')
    }
  }

  const categoryIdToLabel = useMemo(() => {
    const map = new Map()
    for (const c of categories) {
      const id = c?._id || c?.id
      const label = c?.nom || c?.name || c?.libelle || c?.label || c?.titre || c?.title || c?.slug || String(id || '')
      if (id) map.set(String(id), String(label))
    }
    return map
  }, [categories])

  const produitsParCategorie = useMemo(() => {
    const groups = new Map()
    for (const p of (Array.isArray(produits) ? produits : [])) {
      const catFromArray = Array.isArray(p?.categories) && p.categories.length > 0 ? (p.categories[0]?._id || p.categories[0]?.id) : null
      const catId = catFromArray || p?.categorieId || p?.categorie || 'autres'
      const key = String(catId || 'autres')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(p)
    }
    const entries = Array.from(groups.entries())
    entries.sort((a, b) => {
      const la = categoryIdToLabel.get(a[0]) || 'Autres'
      const lb = categoryIdToLabel.get(b[0]) || 'Autres'
      return la.localeCompare(lb, 'fr')
    })
    return entries
  }, [produits, categoryIdToLabel])

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <header className="mb-8">
            <h1 className="font-fredoka text-3xl md:text-4xl text-amber-900 font-semibold text-center">Nos produits</h1>
            <p className="text-amber-200/80 text-center mt-2">Classés par catégorie</p>
          </header>

          {loading ? (
            <div className="text-amber-200">Chargement…</div>
          ) : error ? (
            <div className="text-red-300">{error}</div>
          ) : produitsParCategorie.length === 0 ? (
            <div className="text-amber-200/80">Aucun produit pour le moment.</div>
          ) : (
            <div className="space-y-10">
              {produitsParCategorie.map(([catId, items]) => {
                const first = items[0]
                const populatedLabel = (Array.isArray(first?.categories) && first.categories[0]) ? (first.categories[0].nom || first.categories[0].name || first.categories[0].libelle) : ''
                const label = populatedLabel || categoryIdToLabel.get(catId) || 'Autres'
                return (
                  <section key={catId}>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-amber-100 font-semibold text-xl" style={{ fontFamily: 'Kalam, cursive' }}>{label}</h2>
                      <span className="text-amber-200/70 text-sm">{items.length} produit{items.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                      {items.map((p) => {
                        const prix = typeof p?.prixHT === 'number' ? p.prixHT.toFixed(2) : (p?.prixHT || '')
                        const firstImg = Array.isArray(p?.images) && p.images.length > 0 ? p.images[0] : null
                        const img = (firstImg && (firstImg.image || firstImg.name || firstImg.url || firstImg.path || firstImg.src)) || p?.image?.image || p?.image?.name || p?.image?.url || p?.image?.path || p?.image?.src || p?.imageUrl || ''
                        return (
                          <article key={p?._id || p?.id || p?.nom} className="rounded-xl overflow-hidden bg-[#6b2d22]/60 border border-amber-500/20">
                            <div className="aspect-[3/4] w-full bg-[#2a140f]">
                              {img ? (
                                <img src={img} alt={p?.nom || ''} className="w-full h-full object-cover object-top" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-amber-200/60">Aperçu indisponible</div>
                              )}
                            </div>
                            <div className="p-4 space-y-1">
                              <h3 className="text-amber-100 font-semibold">{p?.nom || 'Sans nom'}</h3>
                              {prix !== '' && <p className="text-amber-200/85 text-sm">{prix} € HT</p>}
                              {p?.description && (
                                <p className="text-amber-200/75 text-sm line-clamp-2">{p.description}</p>
                              )}
                              <div className="pt-2 flex items-center gap-2">
                                <a href={`/produit/${p?._id || p?.id}`} className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-3 py-1.5 text-white text-sm font-semibold transition">Modifier</a>
                                <button
                                  type="button"
                                  onClick={() => deleteProduit(p?._id || p?.id)}
                                  disabled={deletingId === (p?._id || p?.id)}
                                  className="inline-flex items-center gap-2 rounded-md bg-red-700/90 hover:bg-red-700 px-3 py-1.5 text-white text-sm font-semibold transition disabled:opacity-60"
                                >
                                  {deletingId === (p?._id || p?.id) ? 'Suppression…' : 'Supprimer'}
                                </button>
                              </div>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


