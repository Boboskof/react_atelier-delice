import { useEffect, useRef, useState } from "react"
import axios from "axios"

// Panier: récupération du panier utilisateur et démarrage du paiement
// - Utilise Axios avec en-tête Authorization: Bearer <token>
// - GET /command/panier pour récupérer la commande en cours
// - POST /payment/checkout/:id pour initier le paiement et rediriger vers l'URL fournie
export default function Panier() {
  const [data, setData] = useState(null)
  const [message, setMessage] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(null)
  const [extLines, setExtLines] = useState([])
  const [productById, setProductById] = useState({})
  const [imagesIndex, setImagesIndex] = useState(null)

  // Helpers d'URL pour images
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '')
  const toAbsoluteUrl = (u) => {
    if (!u) return null
    if (/^https?:\/\//i.test(u) || u.startsWith('/')) return u
    return `${apiBase}/${u}`
  }

  // Construit une URL d'image depuis un objet produit (tolère plusieurs structures)
  const getImageFromProduct = (p) => {
    if (!p) return null
    // 1) Si objet image riche
    if (p.image && (p.image.image || p.image.url || p.image.name || p.image.path || p.image.src)) {
      return toAbsoluteUrl(p.image.image || p.image.url || p.image.name || p.image.path || p.image.src)
    }
    // 2) Si tableau images
    if (Array.isArray(p.images) && p.images.length > 0) {
      const f = p.images[0]
      if (f && (f.image || f.url || f.name || f.path || f.src)) {
        return toAbsoluteUrl(f.image || f.url || f.name || f.path || f.src)
      }
    }
    // 3) Si `image` est un string (URL relative/absolue)
    if (typeof p.image === 'string') {
      return toAbsoluteUrl(p.image)
    }
    return null
  }

  // Création d'un client Axios local avec baseURL provenant des variables d'environnement
  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000'
  })

  // Récupération du panier
  async function fetchData(){
    try {
      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }
      const tryPaths = async (base) => {
        try {
          const res = await api.get(`${base}/panier`, { headers })
          setData(res.data)
          try { localStorage.setItem('commandeId', String(res?.data?._id || '')) } catch {}
          setLoaded(true)
          // Si aucune ligne n'est fournie par le backend, tenter un fallback via /ligneCommande/all
          const hasInlineLines = Boolean((res?.data?.commandLines && res.data.commandLines.length)
            || (res?.data?.lignesCommande && res.data.lignesCommande.length)
            || (res?.data?.lignescommande && res.data.lignescommande.length)
            || (Array.isArray(res?.data?.lignes) && res.data.lignes.length))
          if (!hasInlineLines && (res?.data?._id)) {
            try {
              const all = await api.get('/ligneCommande/all', { headers })
              const arr = Array.isArray(all?.data) ? all.data : []
              setExtLines(arr.filter((l) => String(l?.commande) === String(res.data._id)))
            } catch {}
          } else {
            setExtLines([])
          }
          // Charger un index des images si l'API existe (/image/all)
          try {
            const imgs = await api.get('/image/all', { headers })
            if (Array.isArray(imgs?.data)) setImagesIndex(imgs.data)
          } catch {}
          return true
        } catch (e) {
          if (e?.response?.status === 404) {
            await api.post(`${base}/panier`, {}, { headers })
            const res2 = await api.get(`${base}/panier`, { headers })
            setData(res2.data)
            try { localStorage.setItem('commandeId', String(res2?.data?._id || '')) } catch {}
            setLoaded(true)
            // Fallback lignes si nécessaire
            const hasInlineLines2 = Boolean((res2?.data?.commandLines && res2.data.commandLines.length)
              || (res2?.data?.lignesCommande && res2.data.lignesCommande.length)
              || (res2?.data?.lignescommande && res2.data.lignescommande.length)
              || (Array.isArray(res2?.data?.lignes) && res2.data.lignes.length))
            if (!hasInlineLines2 && (res2?.data?._id)) {
              try {
                const all = await api.get('/ligneCommande/all', { headers })
                const arr = Array.isArray(all?.data) ? all.data : []
                setExtLines(arr.filter((l) => String(l?.commande) === String(res2.data._id)))
              } catch {}
            } else {
              setExtLines([])
            }
            // Charger un index des images si l'API existe
            try {
              const imgs = await api.get('/image/all', { headers })
              if (Array.isArray(imgs?.data)) setImagesIndex(imgs.data)
            } catch {}
            return true
          }
          throw e
        }
      }

      // Essayer d'abord /commande, puis fallback sur /command
      if (await tryPaths('/commande')) return
      await tryPaths('/command')
    } catch (err) {
      const msg = err?.response?.data?.message || 'Erreur inattendue'
      setError(msg)
      setLoaded(true)
    }
  }

  const didRunRef = useRef(false)
  useEffect(() => {
    if (didRunRef.current) return
    didRunRef.current = true
    fetchData()
  }, [])

  // Lancement du paiement: constitution des items et redirection
  function handlePayment() {
    const items = (data?.commandLines || data?.lignesCommande || data?.lignescommande || []).map((l) => ({
      name: l?.ref?.nom || l?.ref?.titre || 'Délice',
      unit_amount: Math.round(Number(l?.ref?.prixHT ?? l?.ref?.prix ?? 0) * 100),
      quantity: Number(l?.quantite ?? 1)
    }))
    const customer = { email: (typeof localStorage !== 'undefined' ? localStorage.getItem('email') : '') || '' }
    const commandeId = (typeof localStorage !== 'undefined' ? localStorage.getItem('commandeId') : null) || data?._id || null
    const payload = commandeId ? { items, customer, metadata: { commandeId } } : { items, customer }
    api.post('/api/payment/checkout', payload)
      .then(res => { window.location.href = res?.data?.url })
      .catch(err => setMessage(err?.response?.data?.message || 'Erreur de paiement'))
  }

  // Mise en forme prix en euros
  const fmt = (n) => {
    const v = Number(n || 0)
    return v.toFixed(2) + ' €'
  }

  // Normalisation des lignes du panier selon le backend
  const inlineLines = (data?.commandLines) || (data?.lignesCommande) || (data?.lignescommande) || (Array.isArray(data?.lignes) ? data.lignes : [])
  const lines = (Array.isArray(inlineLines) && inlineLines.length > 0) ? inlineLines : extLines
  const total = typeof data?.total !== 'undefined'
    ? data.total
    : lines.reduce((sum, l) => sum + Number(l?.ref?.prixHT ?? l?.ref?.prix ?? 0) * Number(l?.quantite ?? 1), 0)

  // Lorsque les lignes changent, tenter de compléter les produits (pour récupérer les images) si non fournis
  useEffect(() => {
    const fetchMissingProducts = async () => {
      try {
        const token = localStorage.getItem('token')
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined
        const ids = new Set()
        for (const l of (Array.isArray(lines) ? lines : [])) {
          const hasImgInline = Boolean(l?.ref?.images?.[0]?.url || l?.ref?.image?.url)
          const refId = typeof l?.ref === 'string' ? l.ref : (l?.ref?._id || l?.ref?.id)
          if (!hasImgInline && refId && !productById[refId]) ids.add(String(refId))
        }
        if (ids.size === 0) return
        const requests = Array.from(ids).map((id) => api.get(`/produit/${id}`, { headers }))
        const results = await Promise.allSettled(requests)
        const next = { ...productById }
        for (const r of results) {
          if (r.status === 'fulfilled') {
            const p = r.value?.data?.produit || r.value?.data
            const pid = p?._id || p?.id
            if (pid) next[String(pid)] = p
          }
        }
        setProductById(next)
      } catch {}
    }
    fetchMissingProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(lines)])

  // Vide le panier: tente DELETE /commande/panier, sinon supprime chaque ligne via /ligneCommande/:id
  async function clearCart() {
    try {
      const token = localStorage.getItem('token')
      const headers = { Authorization: `Bearer ${token}` }
      // 1) Tentative suppression côté commande
      try {
        await api.delete('/commande/panier', { headers })
        await fetchData()
        return
      } catch (e) {
        // si non supporté: fallback suppression par lignes
      }
      // 2) Fallback: suppression de chaque ligne connue
      const currentLines = Array.isArray(lines) ? lines : []
      const deletions = currentLines
        .filter((l) => l && (l._id || l.id))
        .map((l) => api.delete(`/ligneCommande/${l._id || l.id}`, { headers }))
      if (deletions.length > 0) {
        await Promise.allSettled(deletions)
      }
      await fetchData()
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Impossible de vider le panier')
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="relative max-w-6xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <header className="mb-8 text-center">
            <h1 className="font-fredoka text-3xl md:text-4xl text-amber-100">Panier</h1>
            <p className="text-amber-200/80 mt-2">Vos sélections prêtes à être dégustées</p>
          </header>

          {message && (
            <div className="mb-6 bg-rose-900/50 border border-rose-400/30 text-rose-100 rounded-lg px-4 py-2">
              {message}
            </div>
          )}

          {lines.length === 0 ? (
            <div className="rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-8 text-center">
              <p className="text-amber-200/90">Votre panier est vide.</p>
              <a href="/boutique" className="inline-flex items-center gap-2 mt-4 bg-[#a74934] hover:bg-[#b85742] text-white rounded-md px-4 py-2">
                Découvrir la boutique
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Liste des articles */}
              <section className="lg:col-span-3 space-y-4">
              {lines.map((line) => {
                const nom = line?.ref?.nom || line?.ref?.titre || 'Délice'
                const detail = line?.ref?.tome ? `Tome ${line?.ref?.tome}` : ''
                const prixUnit = (typeof line?.prixUnitaireHT === 'number') ? line.prixUnitaireHT : (line?.ref?.prixHT ?? line?.ref?.prix ?? 0)
                const qte = line?.quantite ?? 1
                const sousTotal = Number(prixUnit) * Number(qte)
                // Résolution d'image: inline -> via produitById -> via /image/all -> null
                let img = getImageFromProduct(line?.ref)
                if (!img) {
                  const refId = typeof line?.ref === 'string' ? line.ref : (line?.ref?._id || line?.ref?.id)
                  const p = refId ? productById[String(refId)] : null
                  img = getImageFromProduct(p)
                }
                if (!img) {
                  // Si image est un ID string, tenter de la résoudre via l'index /image/all
                  const possibleId = typeof line?.ref?.image === 'string' ? line.ref.image : null
                  if (possibleId && Array.isArray(imagesIndex)) {
                    const found = imagesIndex.find((ii) => (ii?._id || ii?.id) === possibleId)
                    if (found) img = found.image || found.url || found.name || found.path || found.src || null
                  }
                }
                const imgSrc = img ? toAbsoluteUrl(img) : null
                return (
                  <div key={line._id} className="flex items-center gap-4 rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#5a291f] border border-amber-500/20 flex items-center justify-center">
                      {imgSrc ? (
                        <img src={imgSrc} alt={nom} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-amber-200/70 text-sm">Aperçu</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-amber-100 truncate">{nom}</div>
                          {detail && <div className="text-amber-200/70 text-sm">{detail}</div>}
                        </div>
                        <div className="text-amber-100 font-semibold hidden sm:block">{fmt(prixUnit)}</div>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="text-amber-200/80 text-sm">Quantité : {qte}</div>
                        <div className="text-amber-100 font-semibold">{fmt(sousTotal)}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
              </section>

              {/* Résumé commande */}
              <aside className="lg:col-span-2">
                <div className="rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-5">
                  <h2 className="text-amber-100 font-semibold mb-4" style={{ fontFamily: 'Kalam, cursive' }}>Résumé</h2>
                  <div className="space-y-2 text-amber-200/90">
                    <div className="flex items-center justify-between">
                      <span>Articles</span>
                      <span>{lines.length}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-amber-500/20 text-amber-100 font-semibold">
                      <span>Total</span>
                      <span>{fmt(total)}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 mt-4">
                    <button onClick={handlePayment} className="inline-flex items-center justify-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold">
                      Payer maintenant
                    </button>
                    <button onClick={clearCart} className="inline-flex items-center justify-center gap-2 rounded-md bg-[#6b2d22] hover:bg-[#814133] px-4 py-2 text-amber-100">
                      Vider le panier
                    </button>
                    <a href="/boutique" className="inline-flex items-center justify-center gap-2 rounded-md bg-[#6b2d22] hover:bg-[#814133] px-4 py-2 text-amber-100">
                      Continuer mes achats
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
