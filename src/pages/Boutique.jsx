import { useEffect, useMemo, useState } from "react"
import CarteProduit from "../components/CarteProduit.jsx"
import httpClient from "../_services/clientService.js"
import "../css/boutique.css"
 

export default function Boutique() {
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Poste une ligne de commande sans commandeId (géré côté backend)
  async function postLigneCommande(headers, { ref, quantite }) {
    const payload = { ref, quantite }
    console.log('[Boutique] POST /ligneCommande/new', payload)
    return await httpClient.post('/ligneCommande/new', payload, headers)
  }

  // Ajouter un article au panier via l'API (Bearer token)
  async function addArticle(produitId, quantite = 1) {
    try {
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      // Quantité minimale 1
      const qty = Math.max(1, Number(quantite) || 1)
      await postLigneCommande(headers, { ref: produitId, quantite: qty })
    } catch (e) {
      // Journaliser l'erreur backend (Joi/Mongoose)
      try { console.log('[Boutique] error data', e?.response?.data) } catch {}
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError("")
      try {
        const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
        const { data } = await httpClient.get('/produit/all', config)
        if (!cancelled) setProduits(Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []))
      } catch (e) {
        if (!cancelled) setError(e?.response?.data?.message || e?.message || 'Erreur de chargement des produits')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    async function loadCats() {
      try {
        const { data } = await httpClient.get('/categorie/all')
        setCategories(Array.isArray(data) ? data : [])
      } catch {}
    }
    load()
    loadCats()
    return () => { cancelled = true }
  }, [])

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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="font-fredoka text-3xl md:text-4xl text-[#6b2d22] text-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)] mb-2">Notre Boutique</h1>
        <p className="text-amber-200/90 text-center mb-6" style={{ fontFamily: 'Kalam, cursive' }}>Découvrez nos délices, classés par catégories.</p>
        {/* Grille produits */}
        <section>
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
                      <div className="mb-3">
                        <h2 className="text-[#6b2d22] text-center font-semibold text-xl" style={{ fontFamily: 'Kalam, cursive' }}>{label}</h2>
                        <p className="text-center text-amber-200/70 text-sm">{items.length} produit{items.length > 1 ? 's' : ''}</p>
                      </div>
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {items.map((p) => {
                          const prix = typeof p?.prixHT === 'number' ? `${p.prixHT.toFixed(2)} €` : (p?.prixHT ? `${p.prixHT} €` : '')
                          const firstImg = Array.isArray(p?.images) && p.images.length > 0 ? p.images[0] : null
                          const img = (firstImg && (firstImg.image || firstImg.name || firstImg.url || firstImg.path || firstImg.src)) || p?.image?.image || p?.image?.name || p?.image?.url || p?.image?.path || p?.image?.src || p?.imageUrl || ''
                          const pid = p?._id || p?.id
                          return (
                            <div key={pid || p?.nom} className="space-y-2">
                              <CarteProduit
                                titre={p?.nom || 'Sans nom'}
                                prix={prix}
                                image={img}
                                etiquette={Array.isArray(p?.compositions) && p.compositions.length ? 'Nouveau' : ''}
                                voirHref={pid ? `/delice/${pid}` : undefined}
                                onAdd={pid ? () => addArticle(pid, 1) : undefined}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </section>
                  )
                })}
              </div>
            )}
        </section>
      </div>
    </div>
  )
}





