import '../css/presentation.css'
 
import { useEffect, useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function Presentation() {
  const imageSrc = "/ChatGPT%20Image%2011%20sept.%202025,%2015_57_18.png";
  const [employes, setEmployes] = useState([])
  const [empLoading, setEmpLoading] = useState(true)
  const [empError, setEmpError] = useState('')
  const [imagesIndex, setImagesIndex] = useState({})

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const path = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
        const { data } = await httpClient.get(path)
        if (!cancelled) setEmployes(Array.isArray(data) ? data : [])
        // Charger les images pour résoudre les avatars par ID si nécessaire
        try {
          const { data: allImages } = await httpClient.get('/image/all')
          const arr = Array.isArray(allImages) ? allImages : []
          const index = {}
          for (const img of arr) {
            const key = img?._id || img?.id
            if (key) index[key] = img?.image || img?.name || img?.url || img?.path || img?.src || ''
          }
          if (!cancelled) setImagesIndex(index)
        } catch {}
      } catch (e) {
        if (!cancelled) setEmpError(e?.response?.data?.message || 'Impossible de charger l\'équipe')
      } finally {
        if (!cancelled) setEmpLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  function resolveAvatarUrl(emp) {
    const a = emp?.avatar
    if (!a) return ''
    if (typeof a === 'object') return a.image || a.name || a.url || a.path || a.src || ''
    if (typeof a === 'string') {
      if ((/^https?:\/\//).test(a) || a.startsWith('/')) return a
      return imagesIndex[a] || ''
    }
    return ''
  }
  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900" style={{ '--nav-fg': '#f59e0b', '--nav-hover': '#fbbf24' }}>
      {/* Fond d'ambiance subtil */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(80px 60px at 20% 15%, rgba(255,180,120,0.06), transparent 60%)," +
            "radial-gradient(100px 80px at 80% 35%, rgba(255,210,150,0.05), transparent 60%)," +
            "radial-gradient(120px 90px at 30% 80%, rgba(255,140,120,0.05), transparent 60%)",
        }}
      />

      {/* En-tête avec titre, image sous le titre, puis texte */}
      <section className="relative">
        <div className="relative max-w-5xl mx-auto px-4 pt-24 md:pt-28 pb-10">
          <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10 mask-palette-hole">
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#6b2d22] mb-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] text-center">
              L’Atelier des Délices
            </h1>
            <div className="mb-6">
              <img
                src={imageSrc}
                alt="L'Atelier des Délices - Établissement"
                className="w-full max-h-[75vh] h-auto object-contain rounded-xl shadow-xl shadow-black/30 bg-[#1e0e0a]"
                draggable="false"
              />
            </div>
            <div className="typo-bistrot text-[#6b2d22] text-center space-y-4 md:space-y-5">
              <p>
                Au cœur de la ville de Paris, L’Atelier des Délices est bien plus qu’une pâtisserie : c’est une maison d’artisans passionnés où chaque création est pensée comme une œuvre d’art. Notre salon de thé élégant et raffiné vous invite à un voyage sensoriel, entre traditions pâtissières françaises et touches de modernité audacieuses.
              </p>
              <p>
                Toutes nos douceurs sont réalisées entièrement à la main, à partir de matières premières d’exception rigoureusement sélectionnées : chocolats grands crus, fruits frais de saison, beurres et crèmes d’origine contrôlée. Chaque entremets, délicat mélange de textures et de saveurs, exprime le savoir-faire et l’exigence de nos artisans.
              </p>
              <p>
                Dans un cadre chaleureux et contemporain, notre terrasse parisienne vous offre l’occasion de savourer un instant hors du temps : une tasse de thé d’exception ou un café soigneusement sélectionné, accompagnés d’une pâtisserie qui marie élégance, équilibre et gourmandise.
              </p>
              <p>
                L’Atelier des Délices, c’est la promesse d’une expérience raffinée, où l’excellence artisanale sublime l’art de recevoir.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Équipe */}
      <div className="relative max-w-5xl mx-auto px-4 -mt-2 mb-10">
        <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600 shadow-[0_0_12px_rgba(251,191,36,0.45)]" />
      </div>
      
      <section className="relative">
        <div className="relative max-w-5xl mx-auto px-4 pb-12">
          <h2 className="text-3xl font-bold text-[#6b2d22] mb-5 text-center">Notre équipe</h2>
          {empLoading ? (
            <p className="text-amber-200 text-center">Chargement…</p>
          ) : empError ? (
            <p className="text-red-300 text-center">{empError}</p>
          ) : employes.length === 0 ? (
            <p className="text-amber-200/80 text-center">Aucun employé pour le moment.</p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {employes.map((emp) => {
                const url = resolveAvatarUrl(emp)
                return (
                  <div key={emp._id || emp.id || emp.email} className="bg-[#6b2d22]/60 rounded-xl p-4 border border-amber-500/20 text-center">
                    <div className="w-full mb-3 rounded-lg overflow-hidden bg-[#2a140f] ring-1 ring-amber-500/20">
                      {url ? (
                        <img src={url} alt={(emp.prenom || '') + ' ' + (emp.nom || '')} className="w-full aspect-[3/4] object-cover object-top" />
                      ) : (
                        <div className="w-full aspect-[3/4] flex items-center justify-center text-amber-200/70 text-3xl">👤</div>
                      )}
                    </div>
                    <div className="text-amber-100 font-semibold">{emp.prenom} {emp.nom}</div>
                    <div className="text-amber-200 mt-1 text-xl md:text-2xl" style={{ fontFamily: 'Kalam, cursive' }}>{emp.poste || 'Équipe'}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Espace de respiration bas de page */}
      <div className="h-16" />
    </div>
  );
}


