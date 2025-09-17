import { Link } from 'react-router-dom'
import '../css/accueil.css'

export default function Accueil() {
  return (
    <div className="accueil-bg min-h-screen ">
      {/* Badge de tâche - coin gauche sous le header */}
      <div className="px-0 pt-3">
        <div className="absolute -top-5 -left-60" aria-label="Tâche Accueil">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="820" height="320" className="drop-shadow text-rose-300">
            <defs>
              <clipPath id="clip-tache-accueil">
                <path d="M6.2 7.1c1.5-2.4 4.7-4.1 7.4-3.6 2.1.4 2.8 1.7 4.3 2.1 1.6.4 3 .2 3.7 1.9.7 1.7-.2 3.3-1.9 4.3-1.8 1-3 .8-4.6 1.7-1.9 1.1-3 3-5.2 3.4-2.4.4-5.3-.5-6.1-2.9-.6-1.8.4-3.8 1.4-5z"/>
              </clipPath>
            </defs>
            <path fill="currentColor" d="M6.2 7.1c1.5-2.4 4.7-4.1 7.4-3.6 2.1.4 2.8 1.7 4.3 2.1 1.6.4 3 .2 3.7 1.9.7 1.7-.2 3.3-1.9 4.3-1.8 1-3 .8-4.6 1.7-1.9 1.1-3 3-5.2 3.4-2.4.4-5.3-.5-6.1-2.9-.6-1.8.4-3.8 1.4-5z"/>
            <g clipPath="url(#clip-tache-accueil)">
              <text x="13" y="11" textAnchor="middle" dominantBaseline="middle" fontFamily="Fredoka, system-ui, sans-serif" fontSize="4.0" fontWeight="400" fill="#472017" transform="rotate(-8 12 12.8)">Accueil</text>
            </g>
          </svg>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="relative mb-16 mt-10">
          <div className="relative h-[50vh] md:h-[140vh] rounded-2xl overflow-hidden">
            <img src="/accueil.png" alt="L'Atelier des Délices" className="absolute inset-0 w-full h-full object-content" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a140f]/80 via-[#2a140f]/30 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center -translate-y-14">
              <div className="text-center px-4 max-w-3xl">
                <h1 className="text-5xl md:text-6xl font-bold text-amber-100 mb-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
                  L'Atelier <br /> des Délices
                </h1>
                <p className="text-xl md:text-2xl text-amber-200/90 mb-8">
                  Découvrez l'art culinaire dans toute sa splendeur. <br /> Des recettes authentiques, <br />
                  des techniques traditionnelles <br /> et des saveurs inoubliables.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    to="/boutique" 
                    className="border-2 border-amber-300 text-amber-300 hover:bg-amber-300 hover:text-[#472017] px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
                  >
                    Découvrir la Boutique
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-6 border border-amber-500/20">
            <div className="text-4xl mb-4">🍳</div>
            <h3 className="text-xl font-semibold text-amber-100 mb-3">Recettes Authentiques</h3>
            <p className="text-amber-200/70">
              Des recettes transmises de génération en génération, 
              adaptées aux goûts modernes.
            </p>
          </div>
          
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-6 border border-amber-500/20">
            <div className="text-4xl mb-4">👨‍🍳</div>
            <h3 className="text-xl font-semibold text-amber-100 mb-3">Techniques Expertes</h3>
            <p className="text-amber-200/70">
              Apprenez les techniques professionnelles avec nos 
              guides détaillés et vidéos explicatives.
            </p>
          </div>
          
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-6 border border-amber-500/20">
            <div className="text-4xl mb-4">🌟</div>
            <h3 className="text-xl font-semibold text-amber-100 mb-3">Qualité Premium</h3>
            <p className="text-amber-200/70">
              Des ingrédients sélectionnés avec soin pour des 
              résultats exceptionnels à chaque fois.
            </p>
          </div>
        </div>

        {/* Latest Content */}
        <div className="bg-[#7a3326]/30 backdrop-blur-sm rounded-xl p-8 border border-amber-500/20">
          <h2 className="text-3xl font-bold text-amber-100 mb-6 text-center">
            Dernières Créations
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-[#6b2d22]/50 rounded-lg overflow-hidden border border-amber-500/20">
                <div className="aspect-video bg-gradient-to-br from-amber-600/20 to-amber-800/20 flex items-center justify-center">
                  <span className="text-amber-300/60 text-sm">Image {i}</span>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-amber-100 mb-2">Recette {i}</h4>
                  <p className="text-amber-200/70 text-sm">Description de la recette...</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
