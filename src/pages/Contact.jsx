import { useState } from 'react'
 

export default function Contact() {
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', sujet: '', message: '' })
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSending(true)
    try {
      // Ici tu peux appeler ton back si tu as une route contact
      // await httpClient.post('/contact', form)
      await new Promise((r) => setTimeout(r, 900))
      setSuccess("Message envoyé. Nous revenons vers vous très vite !")
      setForm({ prenom: '', nom: '', email: '', sujet: '', message: '' })
    } catch (e) {
      setError("Échec de l'envoi. Réessayez plus tard.")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900" style={{ '--nav-fg': '#22d3ee', '--nav-hover': '#67e8f9' }}>
      <div className="relative max-w-6xl mx-auto px-4 py-10">
        <div className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-2xl shadow-black/30 p-6 md:p-10">
          <header className="mb-8">
            <h1 className="font-fredoka text-3xl md:text-4xl text-amber-100 text-center">Contact</h1>
            <p className="text-amber-200/80 text-center mt-2">Une question, une commande spéciale, un événement ? Écrivons-nous.</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Infos */}
            <aside className="lg:col-span-2 space-y-6">
              <div className="rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-5">
                <h2 className="text-amber-100 font-semibold mb-3" style={{ fontFamily: 'Kalam, cursive' }}>Nos coordonnées</h2>
                <ul className="text-amber-200/90 space-y-2">
                  <li>📍 12 Rue de Paris, 75000 Paris</li>
                  <li>✉️ contact@atelier-des-delices.fr</li>
                  <li>☎️ 01 23 45 67 89</li>
                </ul>
              </div>
              <div className="rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-5">
                <h2 className="text-amber-100 font-semibold mb-3" style={{ fontFamily: 'Kalam, cursive' }}>Horaires</h2>
                <ul className="text-amber-200/90 space-y-1">
                  <li>Lun – Ven: 09:00 – 19:00</li>
                  <li>Samedi: 10:00 – 19:30</li>
                  <li>Dimanche: Fermé</li>
                </ul>
              </div>
              <div className="rounded-xl bg-[#6b2d22]/60 border border-amber-500/20 p-5">
                <h2 className="text-amber-100 font-semibold mb-3" style={{ fontFamily: 'Kalam, cursive' }}>Nous rendre visite</h2>
                <div className="aspect-video w-full rounded-lg overflow-hidden ring-1 ring-amber-500/20 bg-[#2a140f]">
                  <iframe
                    title="Carte"
                    className="w-full h-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.9990492416775!2d2.292292615674576!3d48.858373608660206!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDjCsDUxJzMwLjEiTiAywrAxNSczOS44IkU!5e0!3m2!1sfr!2sfr!4v1689350000000"
                  ></iframe>
                </div>
              </div>
            </aside>

            {/* Formulaire */}
            <section className="lg:col-span-3">
              <div className="rounded-2xl bg-[#6b2d22]/40 border border-amber-500/20 p-6">
                <h2 className="text-amber-100 font-semibold mb-4" style={{ fontFamily: 'Kalam, cursive' }}>Écrivez-nous</h2>
                {error && <div className="mb-3 text-red-300 text-sm">{error}</div>}
                {success && <div className="mb-3 text-green-300 text-sm">{success}</div>}
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-amber-200/80 mb-1" htmlFor="prenom">Prénom</label>
                      <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange} required className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-sm text-amber-200/80 mb-1" htmlFor="nom">Nom</label>
                      <input id="nom" name="nom" value={form.nom} onChange={handleChange} required className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-amber-200/80 mb-1" htmlFor="email">Email</label>
                    <input id="email" type="email" name="email" value={form.email} onChange={handleChange} required className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm text-amber-200/80 mb-1" htmlFor="sujet">Sujet</label>
                    <input id="sujet" name="sujet" value={form.sujet} onChange={handleChange} className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-sm text-amber-200/80 mb-1" htmlFor="message">Message</label>
                    <textarea id="message" name="message" rows={6} value={form.message} onChange={handleChange} required className="w-full rounded-md bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 border border-transparent focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2" />
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button type="submit" disabled={sending} className="inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-5 py-2.5 text-white font-semibold transition disabled:opacity-60">
                      {sending ? 'Envoi…' : 'Envoyer'}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}


