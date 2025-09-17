import CarteProduit from "../components/CarteProduit.jsx"
import "../css/boutique.css"

export default function Boutique() {
  const produitsDemo = Array.from({ length: 8 }).map((_, i) => ({
    id: i + 1,
    titre: `Pâtisserie ${i + 1}`,
    prix: `${(6 + i).toFixed(2)} €`,
    image: "",
    etiquette: i % 3 === 0 ? "Nouveau" : i % 4 === 0 ? "Best" : "",
  }))

  return (
    <div className="boutique-bg min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="font-fredoka text-3xl md:text-4xl text-amber-100 mb-6">Notre Boutique</h1>
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6">
          {/* Sidebar filtres */}
          <aside className="bg-[#7a3326]/40 wood-texture border border-amber-500/20 rounded-xl p-4 h-max space-y-4">
            <h2 className="text-amber-100 font-semibold">Filtres</h2>
            <div className="space-y-3 text-amber-200/90 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-amber-300" /> Chocolat
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-amber-300" /> Fruité
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-amber-300" /> Sans gluten
              </label>
            </div>
            <div className="pt-2">
              <label className="block text-amber-200/80 text-sm mb-1">Prix max</label>
              <input type="range" min="5" max="20" defaultValue="12" className="w-full accent-amber-300" />
            </div>
          </aside>

          {/* Grille produits */}
          <section>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {produitsDemo.map((p) => (
                <CarteProduit key={p.id} titre={p.titre} prix={p.prix} image={p.image} etiquette={p.etiquette} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}





