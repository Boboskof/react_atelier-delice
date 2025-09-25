import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

export default function Mediatheque() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function handleDelete(id) {
    const ok = window.confirm('Supprimer cette image ?')
    if (!ok) return
    try {
      await axios.delete(`http://localhost:3000/image/${id}`)
      setImages((prev) => prev.filter((i) => (i._id || i.id) !== id))
    } catch (e) {
      alert('Suppression échouée: ' + (e?.response?.data?.message || e.message))
    }
  }

  function fetchData() {
    let cancelled = false
    async function load() {
      try {
        const { data } = await axios.get('http://localhost:3000/image/all')
        if (!cancelled) setImages(Array.isArray(data) ? data : [])
      } catch (e) {
        if (!cancelled) setError(e.message || 'Erreur lors du chargement des images')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) return (
    <div className="bg-gradient-to-br from-[#472017] to-[#2a140f] flex items-center justify-center min-h-screen text-white">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-300 mx-auto mb-4"></div>
        <p className="text-amber-200/80">Chargement des images...</p>
      </div>
    </div>
  )

  const employes = images.filter((i) => i.avatar === true)
  const patisseries = images.filter((i) => !i.avatar)

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-screen-xl mx-auto px-4 py-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-fredoka text-3xl font-bold text-amber-100">Médiathèque</h1>
            <p className="text-amber-200/70 mt-1">{images.length} image{images.length > 1 ? 's' : ''}</p>
          </div>
          <Link to="/addimage" className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition">
            + Ajouter une image
          </Link>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {images.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="text-xl font-semibold text-amber-100 mb-2">Aucune image</h3>
            <p className="text-amber-200/70">Ajoutez des images pour les voir ici.</p>
          </div>
        ) : (
          <div className="space-y-10 bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-2xl font-bold text-amber-100">Employés</h2>
                <span className="text-amber-200/70 text-sm">{employes.length} image{employes.length > 1 ? 's' : ''}</span>
              </div>
              {employes.length === 0 ? (
                <p className="text-amber-200/70">Aucune image d'employé.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {employes.map((img) => (
                    <figure key={img._id || img.id || img.image} className="bg-[#7a3326]/40 rounded-lg p-2 border border-amber-500/20">
                      {img.image ? (
                        <img
                          src={img.image}
                          alt={img.alt || 'Image'}
                          className="w-full aspect-[4/3] md:aspect-video object-contain object-center bg-[#1e0e0a] ring-2 ring-amber-300/60 rounded"
                        />
                      ) : (
                        <div className="w-full aspect-[4/3] md:aspect-video bg-[#6b2d22] rounded flex items-center justify-center">
                          <span className="text-amber-200/60 text-sm">Aperçu indisponible</span>
                        </div>
                      )}
                      {img.alt && <figcaption className="text-sm text-amber-200/80 mt-2">{img.alt}</figcaption>}
                      <div className="mt-3">
                        <button
                          onClick={() => handleDelete(img._id || img.id)}
                          className="w-full bg-red-700/80 hover:bg-red-600 text-white px-3 py-2 rounded text-sm font-medium transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-2xl font-bold text-amber-100">Pâtisseries</h2>
                <span className="text-amber-200/70 text-sm">{patisseries.length} image{patisseries.length > 1 ? 's' : ''}</span>
              </div>
              {patisseries.length === 0 ? (
                <p className="text-amber-200/70">Aucune image de pâtisserie.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {patisseries.map((img) => (
                    <figure key={img._id || img.id || img.image} className="bg-[#7a3326]/40 rounded-lg p-2 border border-amber-500/20">
                      {img.image ? (
                        <img
                          src={img.image}
                          alt={img.alt || 'Image'}
                          className="w-full aspect-[4/3] md:aspect-video object-contain object-center bg-[#1e0e0a] ring-2 ring-amber-300/60 rounded"
                        />
                      ) : (
                        <div className="w-full aspect-[4/3] md:aspect-video bg-[#6b2d22] rounded flex items-center justify-center">
                          <span className="text-amber-200/60 text-sm">Aperçu indisponible</span>
                        </div>
                      )}
                      {img.alt && <figcaption className="text-sm text-amber-200/80 mt-2">{img.alt}</figcaption>}
                      <div className="mt-3">
                        <button
                          onClick={() => handleDelete(img._id || img.id)}
                          className="w-full bg-red-700/80 hover:bg-red-600 text-white px-3 py-2 rounded text-sm font-medium transition-colors"
                        >
                          Supprimer
                        </button>
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}



