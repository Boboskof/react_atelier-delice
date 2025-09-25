import '../css/footer.css'

export default function Footer() {
  return (
    <footer className="footer-bg text-white relative overflow-hidden">
      {/* Effet de brillance dorée */}
      <div className="footer-shine" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {/* Logo et description */}
          <div className="lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4 text-center sm:text-left">
              <div className="relative self-center sm:self-auto">
                <div className="absolute inset-0 bg-amber-100 rounded-lg transform rotate-3"></div>
                <img
                  src="/logoHD.png"
                  alt="L'Atelier des Délices"
                  className="h-14 sm:h-16 w-auto relative z-10"
                  draggable="false"
                />
              </div>
              <div>
                <h3 className="font-fredoka text-2xl text-amber-100">L'Atelier des Délices</h3>
                <p className="text-amber-200/80 text-sm">Pâtisserie d'exception</p>
              </div>
            </div>
            <p className="text-amber-200/90 leading-relaxed mb-6 max-w-2xl">
              Au cœur de Paris, L'Atelier des Délices vous propose des créations pâtissières d'exception, 
              réalisées avec passion et des matières premières d'origine contrôlée. 
              Chaque délice est une œuvre d'art qui sublime vos moments de gourmandise.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#" className="social-link" aria-label="Facebook">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.83-9.781c-.49 0-.98-.49-.98-.98s.49-.98.98-.98.98.49.98.98-.49.98-.98.98z"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Liens rapides */}
          <div className="text-center sm:text-left">
            <h4 className="font-fredoka text-lg text-amber-100 mb-4">Navigation</h4>
            <ul className="space-y-2">
              <li><a href="/" className="footer-link">Accueil</a></li>
              <li><a href="/presentation" className="footer-link">Présentation</a></li>
              <li><a href="/boutique" className="footer-link">Boutique</a></li>
              <li><a href="/contact" className="footer-link">Contact</a></li>
            </ul>
          </div>

          {/* Informations pratiques */}
          <div className="text-center sm:text-left">
            <h4 className="font-fredoka text-lg text-amber-100 mb-4">Informations</h4>
            <div className="space-y-3 text-amber-200/90">
              <div className="flex items-start gap-3 justify-center sm:justify-start">
                <span className="text-amber-300 mt-1">📍</span>
                <div>
                  <p className="font-medium">Adresse</p>
                  <p className="text-sm">12 Rue de Paris<br />75000 Paris</p>
                </div>
              </div>
              <div className="flex items-start gap-3 justify-center sm:justify-start">
                <span className="text-amber-300 mt-1">🕒</span>
                <div>
                  <p className="font-medium">Horaires</p>
                  <p className="text-sm">Lun-Ven: 9h-19h<br />Sam: 10h-19h30</p>
                </div>
              </div>
              <div className="flex items-start gap-3 justify-center sm:justify-start">
                <span className="text-amber-300 mt-1">📞</span>
                <div>
                  <p className="font-medium">Téléphone</p>
                  <p className="text-sm">01 23 45 67 89</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Séparateur doré */}
        <div className="border-t border-amber-500/30 my-8"></div>

        {/* Copyright et mentions légales */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6 text-amber-200/80 text-sm">
          <p className="text-center">&copy; 2024 L'Atelier des Délices. Tous droits réservés.</p>
          <div className="flex flex-wrap gap-4 md:gap-6 justify-center">
            <a href="#" className="footer-link text-xs">Mentions légales</a>
            <a href="#" className="footer-link text-xs">Politique de confidentialité</a>
            <a href="#" className="footer-link text-xs">CGV</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
