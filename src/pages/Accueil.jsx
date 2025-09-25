// Page d'accueil: couverture visuelle, mise en avant et liens vers la boutique
import { Link } from 'react-router-dom'
import '../css/accueil.css'
 

export default function Accueil() {
  return (
    <div className="min-h-screen bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900" style={{ '--nav-fg': '#f9a8d4', '--nav-hover': '#fbcfe8' }}>
      {/* Badge de tâche - coin gauche sous le header */}
      <div className="px-4 pt-3">
        <div className="absolute -top-2 -left-4 sm:-top-3 sm:-left-8 md:-top-4 md:-left-16 lg:-top-5 lg:-left-32 xl:-left-60" aria-label="Tâche Accueil">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="820" height="320" className="drop-shadow text-rose-300 w-32 h-12 sm:w-48 sm:h-18 md:w-64 md:h-24 lg:w-80 lg:h-30 xl:w-full xl:h-full">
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
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 lg:py-16">
        {/* Hero Section */}
        <div className="relative mb-8 md:mb-16 mt-6 md:mt-10">
          <div className="relative h-[60vh] sm:h-[70vh] md:h-[80vh] lg:h-[110vh] rounded-2xl overflow-hidden">
            <img src="/accueil.png" alt="L'Atelier des Délices" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a140f]/30 via-[#2a140f]/20 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center -translate-y-8 sm:-translate-y-12 md:-translate-y-14">
              <div className="text-center px-4 max-w-3xl">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-amber-100 mb-4 sm:mb-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
                  L'Atelier <br /> des Délices
                </h1>
                <p className="typo-bistrot text-base sm:text-lg md:text-xl lg:text-2xl text-amber-200/90 mb-6 sm:mb-8 leading-relaxed">
                  Découvrez l'art culinaire dans toute sa splendeur. <br className="hidden sm:block" /> 
                  <span className="sm:hidden"> </span>Des recettes authentiques, <br className="hidden sm:block" />
                  <span className="sm:hidden"> </span>des techniques traditionnelles <br className="hidden sm:block" />
                  <span className="sm:hidden"> </span>et des saveurs inoubliables.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                  <Link 
                    to="/boutique" 
                    className="border-2 border-amber-300 text-amber-300 hover:bg-amber-300 hover:text-[#472017] px-6 sm:px-8 py-3 sm:py-4 rounded-lg text-base sm:text-lg font-semibold transition-colors"
                  >
                    Découvrir la Boutique
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16">
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-amber-500/20">
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🍳</div>
            <h3 className="text-lg sm:text-xl font-semibold text-amber-100 mb-2 sm:mb-3">Recettes Authentiques</h3>
            <p className="text-sm sm:text-base text-amber-200/70">
              Des recettes transmises de génération en génération, 
              adaptées aux goûts modernes.
            </p>
          </div>
          
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-amber-500/20">
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">👨‍🍳</div>
            <h3 className="text-lg sm:text-xl font-semibold text-amber-100 mb-2 sm:mb-3">Techniques Expertes</h3>
            <p className="text-sm sm:text-base text-amber-200/70">
              Apprenez les techniques professionnelles avec nos 
              guides détaillés et vidéos explicatives.
            </p>
          </div>
          
          <div className="bg-[#7a3326]/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-amber-500/20 sm:col-span-2 lg:col-span-1">
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🌟</div>
            <h3 className="text-lg sm:text-xl font-semibold text-amber-100 mb-2 sm:mb-3">Qualité Premium</h3>
            <p className="text-sm sm:text-base text-amber-200/70">
              Des ingrédients sélectionnés avec soin pour des 
              résultats exceptionnels à chaque fois.
            </p>
          </div>
        </div>

        {/* Latest Content */}
        <div className="bg-[#7a3326]/30 backdrop-blur-sm rounded-xl p-4 sm:p-6 lg:p-8 border border-amber-500/20">
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-100 mb-4 sm:mb-6 text-center">
            Dernières Créations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-[#6b2d22]/50 rounded-lg overflow-hidden border border-amber-500/20">
                <div className="aspect-video bg-gradient-to-br from-amber-600/20 to-amber-800/20 flex items-center justify-center">
                  <span className="text-amber-300/60 text-xs sm:text-sm">Image {i}</span>
                </div>
                <div className="p-3 sm:p-4">
                  <h4 className="font-semibold text-amber-100 mb-1 sm:mb-2 text-sm sm:text-base">Recette {i}</h4>
                  <p className="text-amber-200/70 text-xs sm:text-sm">Description de la recette...</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
