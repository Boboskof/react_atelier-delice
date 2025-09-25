// ...existing code...
// En-tête principal du site: navigation, menus rapides, compte utilisateur, et animations décoratives
import { useEffect, useState, useMemo } from 'react'
import '../css/header.css'
import Login from '../pages/Login.jsx'

export default function Header() {
  // États d'UI et d'authentification
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [isEmployeeMenuOpen, setIsEmployeeMenuOpen] = useState(false)
  const [isProductMenuOpen, setIsProductMenuOpen] = useState(false)
  const [role, setRole] = useState('')
  const storedPoste = (() => { try { return localStorage.getItem('poste') || '' } catch { return '' } })()
  const userObj = (() => { try { return JSON.parse(localStorage.getItem('user')) || null } catch { return null } })()
  // Déduction des droits rapides via le poste
  const rawPoste = storedPoste || (userObj && typeof userObj.poste === 'string' ? userObj.poste : '')
  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}+/gu, '')
  const p = norm(rawPoste)
  const isChefOrSecond = p === 'chef patissier' || p === 'second patissier'
  // Génère la liste (mémoïsée) des éléments d'animation chocolat
  const chocolateSplashes = useMemo(() => {
    try {
      const elements = []
      
      // Splashs principaux - gros éclaboussures
      for (let i = 0; i < 6; i++) {
        const centerX = 20 + Math.random() * 60
        const centerY = 30 + Math.random() * 40
        const splashCount = 8 + Math.floor(Math.random() * 12)
        
        for (let j = 0; j < splashCount; j++) {
          const angle = (j / splashCount) * Math.PI * 2 + Math.random() * 0.5
          const distance = 15 + Math.random() * 35
          const x = centerX + Math.cos(angle) * distance
          const y = centerY + Math.sin(angle) * distance
          
          elements.push({
            key: `splash-${i}-${j}`,
            type: 'splash',
            x: Math.max(0, Math.min(100, x)),
            y: Math.max(0, Math.min(100, y)),
            size: 2 + Math.random() * 8,
            delay: Math.random() * 3,
            duration: 1.5 + Math.random() * 2,
            angle: angle * 180 / Math.PI,
            velocity: 0.5 + Math.random() * 1.5,
          })
        }
      }
      
      // Gouttes de chocolat qui tombent
      for (let i = 0; i < 12; i++) {
        elements.push({
          key: `drop-${i}`,
          type: 'drop',
          x: Math.random() * 100,
          y: -10,
          size: 4 + Math.random() * 12,
          delay: Math.random() * 4,
          duration: 2 + Math.random() * 3,
          gravity: 0.8 + Math.random() * 0.4,
          wobble: Math.random() * 0.3,
        })
      }
      
      // Éclaboussures secondaires - petites particules
      for (let i = 0; i < 30; i++) {
        elements.push({
          key: `particle-${i}`,
          type: 'particle',
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: 1 + Math.random() * 4,
          delay: Math.random() * 2,
          duration: 1 + Math.random() * 2,
          direction: Math.random() * 360,
          speed: 0.3 + Math.random() * 0.7,
        })
      }
      
      // Bulles de chocolat fondu
      for (let i = 0; i < 8; i++) {
        elements.push({
          key: `bubble-${i}`,
          type: 'bubble',
          x: Math.random() * 100,
          y: 60 + Math.random() * 30,
          size: 6 + Math.random() * 10,
          delay: Math.random() * 3,
          duration: 3 + Math.random() * 4,
          rise: 0.2 + Math.random() * 0.3,
          pulse: 0.8 + Math.random() * 0.4,
        })
      }
      
      // Bulles dorées - effet luxueux
      for (let i = 0; i < 12; i++) {
        elements.push({
          key: `gold-bubble-${i}`,
          type: 'gold-bubble',
          x: Math.random() * 100,
          y: 50 + Math.random() * 40,
          size: 4 + Math.random() * 8,
          delay: Math.random() * 4,
          duration: 4 + Math.random() * 6,
          rise: 0.15 + Math.random() * 0.25,
          pulse: 0.9 + Math.random() * 0.2,
          shimmer: 0.5 + Math.random() * 0.5,
        })
      }
      
      return elements
    } catch { return [] }
  }, [])

  // Synchronisation de l'état connecté/déconnecté avec le localStorage et quelques événements globaux
  useEffect(() => {
    const refreshAuthState = () => {
      try {
        const hasToken = !!localStorage.getItem('token')
        setIsLoggedIn(hasToken)
        if (!hasToken) {
          // Nettoyer les infos orphelines côté client
          localStorage.removeItem('user')
          localStorage.removeItem('role')
          setRole('')
        } else {
          const r = localStorage.getItem('role') || ''
          setRole(r)
        }
      } catch (e) {
        setIsLoggedIn(false)
      }
    }
    refreshAuthState()
    const onStorage = () => refreshAuthState()
    const onFocus = () => refreshAuthState()
    const onAuthChanged = () => refreshAuthState()
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', onFocus)
    window.addEventListener('auth-changed', onAuthChanged)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('auth-changed', onAuthChanged)
    }
  }, [])

  // Ouvre le modal de connexion sur événement global (après inscription par ex.)
  useEffect(() => {
    const onOpenLogin = () => setIsLoginOpen(true)
    window.addEventListener('open-login', onOpenLogin)
    return () => window.removeEventListener('open-login', onOpenLogin)
  }, [])

  // Déconnexion: nettoyage localStorage et notification globale
  function handleLogout() {
    try {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('role')
    } catch (e) {}
    setIsLoggedIn(false)
    setIsUserMenuOpen(false)
    try { window.dispatchEvent(new Event('auth-changed')) } catch (e) {}
    // Rediriger vers l'accueil
    try { window.location.href = '/' } catch (e) {}
  }
  return (
    <header className="w-full bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900 relative z-50 overflow-visible">
      {/* Couche d'animation décorative (chocolat) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden chocolate-splash">
        {chocolateSplashes.map((element) => (
          <span
            key={element.key}
            aria-hidden
            className={`chocolate-element ${element.type}`}
            style={{
              left: `${element.x}%`,
              top: `${element.y}%`,
              width: element.size,
              height: element.size,
              animationDelay: `${element.delay}s`,
              animationDuration: `${element.duration}s`,
              '--angle': element.angle ? `${element.angle}deg` : '0deg',
              '--velocity': element.velocity || 1,
              '--gravity': element.gravity || 1,
              '--wobble': element.wobble || 0,
              '--direction': element.direction ? `${element.direction}deg` : '0deg',
              '--speed': element.speed || 1,
              '--rise': element.rise || 1,
              '--pulse': element.pulse || 1,
              '--shimmer': element.shimmer || 1,
            }}
          />
        ))}
        
        {/* Effets visuels complémentaires */}
        <div className="chocolate-shine" />
        <div className="chocolate-shadows" />
        <div className="chocolate-reflection" />
      </div>
      <div className="relative z-20 max-w-screen-xl flex flex-col items-center justify-center mx-auto p-4 gap-4">
       
          <img
            src="/logoHD.png"
            alt="L'Atelier des Délices"
            className="h-100 w-auto fill-amber-900 header-logo-shadow" 
            draggable="false"
          />
        

        <div className="mx-auto max-w-5xl px-4 py-3 items-center">
          <nav className="relative z-40 bg-[#472017] min-h-14 flex items-center rounded-xl overflow-visible header-nav">
            {/* Barre de navigation principale */}
            <div className="relative z-10 flex items-center justify-center w-full">
              <ul className="flex flex-row items-center font-medium p-4 md:p-0 space-x-6 md:space-x-8 font-fredoka">
                <li>
                  <a href="/" className="inline-flex flex-col items-center py-2 px-3 text-rose-300 hover:text-rose-200 text-[1.06rem] md:text-[1.12rem]">
                    <span>Accueil</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                      <path d="M6.2 7.1c1.5-2.4 4.7-4.1 7.4-3.6 2.1.4 2.8 1.7 4.3 2.1 1.6.4 3 .2 3.7 1.9.7 1.7-.2 3.3-1.9 4.3-1.8 1-3 .8-4.6 1.7-1.9 1.1-3 3-5.2 3.4-2.4.4-5.3-.5-6.1-2.9-.6-1.8.4-3.8 1.4-5z"/>
                    </svg>
                  </a>
                </li>
              
                <li>
                  <a href="/presentation" className="inline-flex flex-col items-center py-2 px-3 text-amber-300 hover:text-amber-200 text-[1.06rem] md:text-[1.12rem]">
                    <span>Présentation</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                      <path d="M5.8 8.4c1-2.8 4.2-5 7.2-4.7 2 .2 3.2 1.3 4.6 1.6 1.7.4 3.2 0 4 1.9.8 1.7.1 3.5-1.8 4.8-1.9 1.2-3.2.8-5 .9-1.9.2-3.5 1.3-5.3 2-2.5 1-5.5.2-6.3-2.3-.5-1.5.7-3 1.6-4.2z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a href="/boutique" className="inline-flex flex-col items-center py-2 px-3 text-orange-300 hover:text-orange-200 text-[1.06rem] md:text-[1.12rem]">
                    <span>Boutique</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                      <path d="M6.4 7.8c1.2-2.2 4-3.8 6.6-3.6 2.3.2 3.3 1.3 4.6 1.7 1.4.4 2.7.2 3.4 1.7.9 1.8-.2 3.5-2.1 4.4-1.6.7-3 .6-4.5 1.5-1.8 1-3.1 3-5.2 3.4-2.2.4-4.8-.6-5.6-2.6-.6-1.4.4-3 1.8-3.9z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a href="#" className="inline-flex flex-col items-center py-2 px-3 text-lime-300 hover:text-lime-200 text-[1.06rem] md:text-[1.12rem]">
                    <span>Blog</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                      <path d="M5.2 8c1.1-2.4 4.1-4.2 6.8-3.9 2 .2 3.2 1.2 4.6 1.5 1.3.3 2.4.1 3.1 1.7.7 1.5 0 3-1.6 3.9-1.7 1-3 .9-4.6 1.4-1.7.5-3 2.1-4.9 2.5-2.2.5-4.7-.5-5.4-2.7-.5-1.3.6-2.9 2-4.4z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a href="/contact" className="inline-flex flex-col items-center py-2 px-3 text-cyan-300 hover:text-cyan-200 text-[1.06rem] md:text-[1.12rem]">
                    <span>Contact</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                      <path d="M4.9 8.6c1.2-2.6 4.2-4.5 7-4.2 2 .2 3.2 1.1 4.7 1.5 1.5.4 2.9.1 3.6 1.8.6 1.5.1 3-1.5 3.9-1.8 1.1-3.1.9-4.7 1.6-1.6.7-2.8 2.1-4.6 2.6-2.3.7-5.1-.3-5.9-2.5-.5-1.2.4-2.7 1.4-3.7z"/>
                    </svg>
                  </a>
                </li>
                {/* Exemple d'ancien menu 'Ajouter' (désactivé) */}
                {/* {isLoggedIn && role !== 'client' && (
                  <li className="relative">
                    <button
                      type="button"
                      className="inline-flex flex-col items-center py-2 px-3 text-amber-300 hover:text-amber-200 text-[1.06rem] md:text-[1.12rem]"
                      onClick={() => setIsAddMenuOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={isAddMenuOpen ? 'true' : 'false'}
                    >
                      <span>Ajouter</span>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                        <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                    {isAddMenuOpen && (
                      <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 rounded-md border border-[#6b2d22] bg-[#7a3326] text-amber-100 shadow-lg z-50">
                        <ul className="py-1" role="menu">
                          <li>
                            <a href="/addimage" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsAddMenuOpen(false)}>Ajouter une image</a>
                          </li>
                          {role === 'employe' && (
                            <li>
                              <a href="/addequipe" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsAddMenuOpen(false)}>Ajouter un employé</a>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </li>
                )}
                {isLoggedIn && role !== 'client' && (
                  <li>
                    <a href="/mediatheque" className="inline-flex flex-col items-center py-2 px-3 text-fuchsia-300 hover:text-fuchsia-200 text-[1.06rem] md:text-[1.12rem]">
                      <span>Médiathèque</span>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-7 h-7 md:w-8 md:h-8 drop-shadow">
                        <path d="M5.6 8c1.4-2.4 4.5-3.9 7.1-3.6 2.2.3 3.4 1.4 4.9 1.8 1.4.3 2.6.1 3.3 1.8.6 1.5 0 2.9-1.7 3.9-1.7 1-2.9.8-4.4 1.4-1.7.7-3 2.3-5 2.7-2.2.4-4.9-.5-5.7-2.6-.6-1.4.3-2.9 1.6-3.4z"/>
                      </svg>
                    </a>
                  </li>
                )} */}
                <li>
                  <div className="md:ml-4 flex items-center gap-3">
                    <a href="/panier" className="bg-[#a74934] hover:bg-[#b85742] border-none text-white rounded-lg px-3 py-2">
                      <span aria-hidden className="text-2xl leading-none">🛒</span>
                      <span className="sr-only">Panier</span>
                    </a>

                    <div className="relative pr-3">
                      <button
                        type="button"
                        className="text-amber-300 bg-[#6b2d22] hover:bg-[#814133] rounded-lg px-3 py-2"
                        onClick={() => setIsUserMenuOpen((v) => !v)}
                        aria-haspopup="menu"
                        aria-expanded={isUserMenuOpen ? 'true' : 'false'}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                          className="w-7 h-7"
                        >
                          <path d="M12 12c2.761 0 5-2.239 5-5S14.761 2 12 2 7 4.239 7 7s2.239 5 5 5zm0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5z" />
                        </svg>
                        <span className="sr-only">Compte</span>
                      </button>

                      {isUserMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 rounded-md border border-[#6b2d22] bg-[#7a3326] text-amber-100 shadow-lg z-50">
                          {!isLoggedIn ? (
                            <ul className="py-1" role="menu">
                              <li className="px-2 py-1">
                                <button
                                  type="button"
                                  className="block w-full text-left px-2 py-1 hover:bg-[#6b2d22] rounded"
                                  onClick={() => { setIsUserMenuOpen(false); setIsLoginOpen(true); }}
                                >
                                  Connexion
                                </button>
                              </li>
                              <li>
                                <a href="/register" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem">Inscription</a>
                              </li>
                            </ul>
                          ) : (
                            <ul className="py-1" role="menu">
                              <li>
                                <a href="/profil" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsUserMenuOpen(false)}>Profil</a>
                              </li>
                              <li>
                                <button className="w-full text-left px-4 py-2 hover:bg-[#6b2d22]" onClick={handleLogout} role="menuitem">Déconnexion</button>
                              </li>
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </nav>
          {/* Barre d'accès rapide (Chef/Second Pâtissier) sinon zone recherche */}
          {isLoggedIn && isChefOrSecond ? (
            <div className="w-full flex justify-center">
              <div className="relative z-30 inline-block w-auto bg-[#5a291f]/90 shadow-lg shadow-black/20 rounded-xl mt-6">
                <div className="max-w-screen-xl px-4 py-2">
                <div className="flex items-center justify-center gap-3 whitespace-nowrap">
                  <a href="/mediatheque" className="inline-flex items-center gap-2 bg-[#a74934] hover:bg-[#b85742] text-white rounded-md px-3 py-1.5 text-sm">
                    <span aria-hidden>📚</span>
                    <span>Médiathèque</span>
                  </a>
                  <a href="/addimage" className="inline-flex items-center gap-2 bg-[#6b2d22] hover:bg-[#814133] text-amber-100 rounded-md px-3 py-1.5 text-sm">
                    <span aria-hidden>➕</span>
                    <span>Ajouter une image</span>
                  </a>
                  {/* Dropdown Employé (accès rapide) */}
                  {role !== 'client' && (
                    <div className="relative">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 bg-[#6b2d22] hover:bg-[#814133] text-amber-100 rounded-md px-3 py-1.5 text-sm"
                        onClick={() => { setIsEmployeeMenuOpen((v) => !v); setIsProductMenuOpen(false) }}
                        aria-haspopup="menu"
                        aria-expanded={isEmployeeMenuOpen ? 'true' : 'false'}
                      >
                        <span aria-hidden>👤</span>
                        <span>Employé</span>
                      </button>
                      {isEmployeeMenuOpen && (
                        <div className="absolute left-0 mt-2 w-56 rounded-md border border-[#6b2d22] bg-[#7a3326] text-amber-100 shadow-lg z-50">
                          <ul className="py-1" role="menu">
                            <li>
                              <a href="/addequipe" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsEmployeeMenuOpen(false)}>Ajouter un employé</a>
                            </li>
                            <li>
                              <a href="/employes" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsEmployeeMenuOpen(false)}>Modifier</a>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  {/* Dropdown Produit (accès rapide) */}
                  {(role === 'admin' || isChefOrSecond) && (
                    <div className="relative">
                      <button
                        type="button"
                        className="inline-flex items-center gap-2 bg-[#6b2d22] hover:bg-[#814133] text-amber-100 rounded-md px-3 py-1.5 text-sm"
                        onClick={() => { setIsProductMenuOpen((v) => !v); setIsEmployeeMenuOpen(false) }}
                        aria-haspopup="menu"
                        aria-expanded={isProductMenuOpen ? 'true' : 'false'}
                      >
                        <span aria-hidden>🍰</span>
                        <span>Produit</span>
                      </button>
                      {isProductMenuOpen && (
                        <div className="absolute left-0 mt-2 w-56 rounded-md border border-[#6b2d22] bg-[#7a3326] text-amber-100 shadow-lg z-50">
                          <ul className="py-1" role="menu">
                            <li>
                              <a href="/addproduit" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsProductMenuOpen(false)}>Ajouter un produit</a>
                            </li>
                            <li>
                              <a href="/produits" className="block px-4 py-2 hover:bg-[#6b2d22]" role="menuitem" onClick={() => setIsProductMenuOpen(false)}>Modifier</a>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-30 w-120 mx-auto bg-[#5a291f]/90 shadow-lg shadow-black/20 rounded-xl mt-6">
              <div className="max-w-screen-xl mx-auto px-4 py-1">
                <form className="flex items-center justify-center gap-2" role="search" onSubmit={(e) => e.preventDefault()}>
                  <input type="text" placeholder="Rechercher..." className="w-full max-w-xs md:max-w-sm h-9 text-sm rounded-md border border-transparent bg-amber-200 placeholder-amber-600/60 text-amber-900 focus:ring-2 focus:ring-amber-300 focus:border-transparent" />
                  <button type="submit" className="bg-[#a74934] hover:bg-[#b85742] border-none text-white rounded-md px-2.5 py-1.5 text-sm">
                    <span aria-hidden className="text-2xl leading-none">🔍</span>
                    <span className="sr-only">Rechercher</span>
                  </button>
                </form>
              </div>
            </div>
          )}
          {/* Modal de connexion (contrôlé) */}
          <Login showTrigger={false} controlledOpen={isLoginOpen} setControlledOpen={setIsLoginOpen} />
        </div>
      </div>
    </header>
  )
}
// ...existing