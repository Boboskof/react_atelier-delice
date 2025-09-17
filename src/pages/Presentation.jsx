import '../css/presentation.css'
import { useEffect, useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function Presentation() {
  const imageSrc = "/ChatGPT%20Image%2011%20sept.%202025,%2015_57_18.png";
  const [employes, setEmployes] = useState([])
  const [empLoading, setEmpLoading] = useState(true)
  const [empError, setEmpError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const path = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
        const { data } = await httpClient.get(path)
        if (!cancelled) setEmployes(Array.isArray(data) ? data : [])
      } catch (e) {
        if (!cancelled) setEmpError(e?.response?.data?.message || 'Impossible de charger l\'équipe')
      } finally {
        if (!cancelled) setEmpLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])
  return (
    <div className="presentation-bg min-h-screen text-white">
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
            <h1 className="text-4xl md:text-5xl font-extrabold text-amber-100 mb-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] text-center">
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
            <div className="space-y-5 font-bold leading-relaxed text-amber-100 text-center">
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
      <section className="relative">
        <div className="relative max-w-5xl mx-auto px-4 pb-12">
          <h2 className="text-3xl font-bold text-amber-100 mb-5 text-center">Notre équipe</h2>
          {empLoading ? (
            <p className="text-amber-200 text-center">Chargement…</p>
          ) : empError ? (
            <p className="text-red-300 text-center">{empError}</p>
          ) : employes.length === 0 ? (
            <p className="text-amber-200/80 text-center">Aucun employé pour le moment.</p>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {employes.map((emp) => (
                <div key={emp._id} className="bg-[#6b2d22]/60 rounded-xl p-4 border border-amber-500/20 text-center">
                  <div className="text-4xl mb-2" aria-hidden>👤</div>
                  <div className="text-amber-100 font-semibold">{emp.prenom} {emp.nom}</div>
                  <div className="text-amber-200/80 text-sm mt-1">{emp.poste || 'Équipe'}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Espace de respiration bas de page */}
      <div className="h-16" />
    </div>
  );
}


