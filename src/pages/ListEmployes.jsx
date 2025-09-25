import { useEffect, useState } from 'react'
import httpClient from '../_services/clientService.js'

export default function ListEmployes() {
  const [employes, setEmployes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchEmployes() {
    setError('')
    setLoading(true)
    try {
      const path = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
      const { data } = await httpClient.get(path)
      setEmployes(Array.isArray(data) ? data : [])
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      setError(e?.response?.data?.message || 'Impossible de charger les employés')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployes()
  }, [])

  async function handleDelete(id) {
    if (!id) return
    if (!confirm('Supprimer cet employé ?')) return
    try {
      const base = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
      await httpClient.delete(`${base}/${id}`)
      setEmployes((list) => list.filter((e) => e._id !== id))
    } catch (e) {
      try { console.log(e?.response?.data) } catch {}
      alert(e?.response?.data?.message || 'Suppression impossible')
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <h1 className="font-fredoka text-3xl md:text-4xl text-amber-900 font-semibold mb-6 text-center">Modifier employé</h1>

          {loading ? (
            <p className="text-amber-200">Chargement…</p>
          ) : error ? (
            <p className="text-red-300">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-md">
                <thead>
                  <tr className="text-amber-200/80">
                    <th className="text-left py-2 pr-3">Prénom</th>
                    <th className="text-left py-2 pr-3">Nom</th>
                    <th className="text-left py-2 pr-3">Email</th>
                    <th className="text-left py-2 pr-3">Poste</th>
                    <th className="text-left py-2 pr-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employes.map((emp) => (
                    <tr key={emp._id} className="border-t border-amber-500/10">
                      <td className="py-2 pr-3">{emp.prenom}</td>
                      <td className="py-2 pr-3">{emp.nom}</td>
                      <td className="py-2 pr-3">{emp.email}</td>
                      <td className="py-2 pr-3">{emp.poste}</td>
                      <td className="py-2 pr-3">
                        <div className="flex gap-2">
                          <a href={`/employe/${emp._id}`} className="inline-flex items-center gap-1 bg-[#6b2d22] hover:bg-[#814133] text-amber-100 rounded px-2 py-1">
                            ✏️ <span className="sr-only">Modifier</span>
                          </a>
                          <button type="button" onClick={() => handleDelete(emp._id)} className="inline-flex items-center gap-1 bg-[#a74934] hover:bg-[#b85742] text-white rounded px-2 py-1">
                            🗑️ <span className="sr-only">Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {employes.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-amber-200/70">Aucun employé</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


