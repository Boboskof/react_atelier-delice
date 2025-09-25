import { useEffect, useState } from 'react'
import httpClient from '../_services/clientService.js'
import { useNavigate } from 'react-router-dom'
 

export default function Profil() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', telephonePro: '', adressePro: '', telephone: '', adresse: '' })
  const [avatarUrl, setAvatarUrl] = useState('')
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [role, setRole] = useState('')
  const [poste, setPoste] = useState('')

  function readUser() {
    try {
      const raw = localStorage.getItem('user')
      if (!raw) return null
      return JSON.parse(raw)
    } catch { return null }
  }

  useEffect(() => {
    const u = readUser()
    const token = (() => { try { return localStorage.getItem('token') } catch { return null } })()
    const initialRole = u?.role || ''
    const storedPoste = (() => { try { return localStorage.getItem('poste') || '' } catch { return '' } })()
    const initialId = u?._id || u?.id || ''
    setRole(initialRole)
    setUserId(initialId)

    async function load() {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
      try {
        let user
        if (initialRole === 'employe' && initialId) {
          const baseEmp = import.meta.env.VITE_GET_EMPLOYEES_PATH || '/user/employes'
          const { data } = await httpClient.get(`${baseEmp}/${initialId}`, config)
          user = data
        } else {
          const baseUser = import.meta.env.VITE_USER_BASE_PATH || import.meta.env.VITE_PROFILE_PATH || '/user'
          if (initialId) {
            const { data } = await httpClient.get(`${baseUser}/${initialId}`, config)
            user = data?.user || data
          } else {
            user = u || {}
          }
        }
        user = user || u || {}
        setRole(user?.role || initialRole)
        setPoste(user?.poste || storedPoste || '')
        setUserId(user?._id || user?.id || initialId)
        setForm({
          prenom: user?.prenom || '',
          nom: user?.nom || '',
          email: user?.email || '',
          telephonePro: user?.telephonePro || '',
          adressePro: user?.adressePro || '',
          telephone: user?.telephone || '',
          adresse: user?.adresse || '',
        })
        if (user?.avatar && (user.avatar.image || user.avatar.name || user.avatar.url || user.avatar.path || user.avatar.src)) {
          setAvatarUrl(user.avatar.image || user.avatar.name || user.avatar.url || user.avatar.path || user.avatar.src || '')
        } else if (typeof user?.avatar === 'string') {
          // Si la valeur ressemble à une URL/chemin, l'utiliser directement
          if (/(^https?:\/\/)|(^\/)/.test(user.avatar)) {
            setAvatarUrl(user.avatar)
          } else {
            try {
              const { data: allImages } = await httpClient.get('/image/all')
              const arr = Array.isArray(allImages) ? allImages : []
              const img = arr.find((i) => (i?._id || i?.id) === user.avatar)
              setAvatarUrl(img?.image || img?.name || '')
            } catch {}
          }
        } else {
          setAvatarUrl('')
        }
      } catch {
          if (u) {
          setForm({
            prenom: u?.prenom || '',
            nom: u?.nom || '',
            email: u?.email || '',
            telephonePro: u?.telephonePro || '',
            adressePro: u?.adressePro || '',
            telephone: u?.telephone || '',
            adresse: u?.adresse || '',
          })
          setPoste(u?.poste || storedPoste || '')
          if (u?.avatar && (u.avatar.image || u.avatar.name || u.avatar.url || u.avatar.path || u.avatar.src)) {
            setAvatarUrl(u.avatar.image || u.avatar.name || u.avatar.url || u.avatar.path || u.avatar.src || '')
          } else if (typeof u?.avatar === 'string') {
            if (/(^https?:\/\/)|(^\/)/.test(u.avatar)) {
              setAvatarUrl(u.avatar)
            } else {
              try {
                const { data: allImages } = await httpClient.get('/image/all')
                const arr = Array.isArray(allImages) ? allImages : []
                const img = arr.find((i) => (i?._id || i?.id) === u.avatar)
                setAvatarUrl(img?.image || img?.name || '')
              } catch {}
            }
          } else {
            setAvatarUrl('')
          }
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  function goToEdit() {
    if (role === 'employe' && userId) {
      navigate(`/employe/${userId}`)
    }
  }

  if (loading) return (
    <div className="min-h-screen text-white boutique-bg flex items-center justify-center">
      <p className="text-amber-200">Chargement du profil…</p>
    </div>
  )

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <div className="mb-6 text-center">
            <h1 className="font-fredoka text-3xl md:text-4xl text-amber-900 font-semibold">Mon profil</h1>
            {poste && (
              <p className="mt-1 text-amber-900/95 font-bold text-2xl md:text-3xl" style={{ fontFamily: 'Kalam, cursive' }}>{poste}</p>
            )}
            <div className="flex items-center justify-center gap-2 mt-2 mb-4">
              <p className="text-amber-200/85">Rôle</p>
              {role && (
                <span className="inline-flex items-center rounded-full bg-[#6b2d22] text-amber-100 px-3 py-0.5 text-xs ring-1 ring-amber-500/20">
                  {role}
                </span>
              )}
            </div>
            {role === 'employe' && (
              <div className="w-full bg-[#6b2d22] ring-2 ring-amber-300/30 rounded-xl overflow-hidden flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Photo de profil" className="w-full h-auto object-contain" />
                ) : (
                  <div className="w-full aspect-[16/9] flex items-center justify-center text-amber-200/70">Aucune photo</div>
                )}
              </div>
            )}
          </div>

          {error && <div className="text-red-300 text-sm mb-3">{error}</div>}
          {success && <div className="text-green-300 text-sm mb-3">{success}</div>}

          <div className="space-y-5">
            {/* Identité */}
            <section className="rounded-2xl bg-[#6b2d22]/40 border border-amber-500/20 p-4">
              <h2 className="text-amber-100 font-semibold mb-3" style={{ fontFamily: 'Kalam, cursive' }}>Identité</h2>
              <ul className="divide-y divide-amber-500/10">
                <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                  <span className="text-amber-200/80 text-sm">Prénom</span>
                  <span className="text-amber-50">{form.prenom || '—'}</span>
                </li>
                <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                  <span className="text-amber-200/80 text-sm">Nom</span>
                  <span className="text-amber-50">{form.nom || '—'}</span>
                </li>
                {poste && (
                  <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                    <span className="text-amber-200/80 text-sm">Poste</span>
                    <span className="text-amber-50">{poste}</span>
                  </li>
                )}
              </ul>
            </section>

            {/* Contact */}
            <section className="rounded-2xl bg-[#6b2d22]/40 border border-amber-500/20 p-4">
              <h2 className="text-amber-100 font-semibold mb-3" style={{ fontFamily: 'Kalam, cursive' }}>Contact</h2>
              <ul className="divide-y divide-amber-500/10">
                <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                  <span className="text-amber-200/80 text-sm">Email</span>
                  {form.email ? (
                    <a href={`mailto:${form.email}`} className="text-amber-100 underline underline-offset-2 break-all">{form.email}</a>
                  ) : (
                    <span className="text-amber-50">—</span>
                  )}
                </li>
                {role === 'employe' ? (
                  <>
                    <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <span className="text-amber-200/80 text-sm">Téléphone pro</span>
                      {form.telephonePro ? (
                        <a href={`tel:${form.telephonePro}`} className="text-amber-100">{form.telephonePro}</a>
                      ) : (
                        <span className="text-amber-50">—</span>
                      )}
                    </li>
                    <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <span className="text-amber-200/80 text-sm">Adresse pro</span>
                      <span className="text-amber-50">{form.adressePro || '—'}</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <span className="text-amber-200/80 text-sm">Téléphone</span>
                      {form.telephone ? (
                        <a href={`tel:${form.telephone}`} className="text-amber-100">{form.telephone}</a>
                      ) : (
                        <span className="text-amber-50">—</span>
                      )}
                    </li>
                    <li className="py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-1">
                      <span className="text-amber-200/80 text-sm">Adresse</span>
                      <span className="text-amber-50">{form.adresse || '—'}</span>
                    </li>
                  </>
                )}
              </ul>
            </section>

            <div className="flex items-center justify-end gap-3 pt-2">
              {role === 'employe' && (
                <button type="button" onClick={goToEdit} className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition">
                  Modifier
                </button>
              )}
              {role === 'client' && (
                <a href="/profil/edit" className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition">
                  Modifier
                </a>
              )}
              {role === 'admin' && (
                <>
                  <a href="/profil/edit" className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition">
                    Modifier
                  </a>
                  <a href="/employes" className="inline-flex items-center gap-2 rounded-md bg-[#6b2d22] hover:bg-[#814133] px-4 py-2 text-amber-100 font-semibold transition">
                    Gérer les employés
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


