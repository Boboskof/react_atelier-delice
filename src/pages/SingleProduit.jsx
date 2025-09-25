import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import httpClient from '../_services/clientService.js'

export default function SingleProduit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [produit, setProduit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [resolvedImageUrl, setResolvedImageUrl] = useState('')
  const [displayImageUrl, setDisplayImageUrl] = useState('')
  const [qte, setQte] = useState(1)
  const [adding, setAdding] = useState(false)
  const [navigated, setNavigated] = useState(false)

  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
  const toAbsoluteUrl = (u) => {
    if (!u) return ''
    if (/^https?:\/\//i.test(u) || u.startsWith('/')) return u
    return `${apiBase}/${u}`
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
        const base = import.meta.env.VITE_PRODUITS_BASE_PATH || '/produit'
        const { data } = await httpClient.get(`${base}/${id}`, config)
        const p = data?.produit || data
        if (!cancelled) setProduit(p)
        // Résoudre une URL si image est un ID string
        try {
          const maybeId = p?.image
          if (maybeId && typeof maybeId === 'string' && !/^https?:\/\//i.test(maybeId) && !maybeId.startsWith('/')) {
            const { data: allImages } = await httpClient.get('/image/all')
            const arr = Array.isArray(allImages) ? allImages : []
            const img = arr.find((i) => (i?._id || i?.id) === maybeId)
            if (img) setResolvedImageUrl(toAbsoluteUrl(img.image || img.url || img.name || ''))
          }
        } catch {}
      } catch (e) {
        if (!cancelled) setError(e?.response?.data?.message || 'Impossible de charger le produit')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id])

  const mainImg = (() => {
    if (!produit) return ''
    if (produit.image && (produit.image.image || produit.image.url || produit.image.name)) return toAbsoluteUrl(produit.image.image || produit.image.url || produit.image.name)
    if (resolvedImageUrl) return resolvedImageUrl
    if (Array.isArray(produit.images) && produit.images.length > 0) {
      const f = produit.images[0]
      return toAbsoluteUrl(f?.image || f?.url || f?.name || '')
    }
    if (typeof produit.image === 'string') return toAbsoluteUrl(produit.image)
    return ''
  })()

  const catLabel = (() => {
    const c = Array.isArray(produit?.categories) && produit.categories[0] ? produit.categories[0] : null
    if (!c) return ''
    return c.nom || c.name || c.libelle || c.label || c.titre || c.title || c.slug || ''
  })()

  // Mettre à jour l'image affichée lorsque le main change
  useEffect(() => {
    if (mainImg) setDisplayImageUrl(mainImg)
  }, [mainImg])

  // Poste une ligne de commande avec le schéma attendu par le backend (sans commandeId)
  async function postLigneCommande(headers, { ref, quantite }) {
    const payload = {
      ref: String(ref),
      quantite: Number(quantite) || 1,
    }
    return await httpClient.post('/ligneCommande/new', payload, headers)
  }

  // Ajout au panier via l'API (utilise le Bearer token) - accepte un produitId
  async function addArticle(produitId, evt) {
    try {
      if (evt && typeof evt.preventDefault === 'function') evt.preventDefault()
      if (adding || navigated) return
      setAdding(true)
      const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
      const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      // Quantité bornée par le stock
      const maxStock = typeof produit?.stock === 'number' ? produit.stock : 9999
      const qty = Math.max(1, Math.min(Number(qte) || 1, maxStock))
      // POST ligne (ref = produitId)
      const ref = produitId || produit?._id || id
      console.log('[SingleProduit] POST /ligneCommande/new payload', { ref, quantite: qty })
      await postLigneCommande(headers, { ref, quantite: qty })
      if (!navigated) { setNavigated(true); navigate('/panier') }
    } catch (err) {
      try { console.error('[SingleProduit] error data', err?.response?.data || err?.message) } catch {}
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-5xl mx-auto px-4 py-10">
        {loading ? (
          <div className="text-amber-200">Chargement…</div>
        ) : error ? (
          <div className="text-red-300">{error}</div>
        ) : !produit ? (
          <div className="text-amber-200/80">Produit introuvable.</div>
        ) : (
          <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 overflow-hidden">
            {/* Bandeau image + vignettes */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="bg-[#2a140f] p-6 flex items-center justify-center">
                {displayImageUrl ? (
                  <img src={displayImageUrl} alt={produit?.nom || ''} className="w-full h-auto max-h-[70vh] object-contain rounded-lg ring-2 ring-amber-300/40" />
                ) : (
                  <div className="w-full h-[60vh] flex items-center justify-center text-amber-200/60">Aperçu indisponible</div>
                )}
              </div>
              <div className="p-6 md:p-8 space-y-5">
                {/* En-tête produit */}
                <div className="space-y-2">
                  <h1 className="font-fredoka text-3xl md:text-4xl text-[#6b2d22] drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]">{produit?.nom}</h1>
                  <div className="flex flex-wrap items-center gap-2">
                    {catLabel && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 text-[#6b2d22] px-3 py-1 text-xs font-semibold">{catLabel}</span>
                    )}
                    {typeof produit?.prixHT === 'number' && (
                      <span className="inline-flex items-center rounded-full bg-[#a74934] text-white px-3 py-1 text-sm font-semibold">{produit.prixHT.toFixed(2)} € HT</span>
                    )}
                  </div>
                </div>

                {/* Description */}
                {produit?.description && (
                  <p className="text-amber-100/90 leading-relaxed" style={{ fontFamily: 'Kalam, cursive' }}>{produit.description}</p>
                )}

                {/* Chips compositions & allergènes */}
                <div className="space-y-3">
                  {Array.isArray(produit?.compositions) && produit.compositions.length > 0 && (
                    <div>
                      <h3 className="text-amber-100 font-semibold mb-2">Compositions</h3>
                      <div className="flex flex-wrap gap-2">
                        {produit.compositions.map((c, idx) => (
                          <span key={idx} className="inline-flex items-center rounded-full bg-[#6b2d22] text-amber-100 px-3 py-1 text-xs">{String(c)}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {Array.isArray(produit?.allergenes) && produit.allergenes.length > 0 && (
                    <div>
                      <h3 className="text-amber-100 font-semibold mb-2">Allergènes</h3>
                      <div className="flex flex-wrap gap-2">
                        {produit.allergenes.map((a, idx) => (
                          <span key={idx} className="inline-flex items-center rounded-full bg-amber-100/20 text-amber-100 px-3 py-1 text-xs ring-1 ring-amber-300/30">{String(a)}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-2 flex items-center gap-3">
                  <button onClick={() => navigate('/boutique')} className="rounded-md border border-amber-500/30 px-4 py-2 text-amber-100 hover:bg-[#6b2d22]">Retour boutique</button>
                  {/* Sélecteur de quantité (dropdown) */}
                  <div className="flex items-center gap-2">
                    <label className="text-amber-100/90 text-sm">Qté</label>
                    <select
                      value={qte}
                      onChange={(e) => setQte(e.target.value)}
                      className="w-24 rounded-md bg-[#2a140f] border border-amber-500/30 px-3 py-2 text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                    >
                      {(Array.from({ length: (typeof produit?.stock === 'number' ? Math.max(1, Math.min(produit.stock, 10)) : 10) }, (_, i) => i + 1)).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" onClick={(e) => addArticle(produit?._id || id, e)} disabled={adding} className="rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold disabled:opacity-60 disabled:cursor-not-allowed">{adding ? 'Ajout…' : 'Ajouter au panier'}</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


