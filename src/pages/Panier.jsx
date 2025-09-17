export default function Panier() {
  const items = []

  const total = items.reduce((sum, it) => sum + (it.prix || 0) * (it.qte || 1), 0)

  return (
    <div className="min-h-screen text-white boutique-bg">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="bg-[#7a3326]/40 wood-texture sweets-splats border border-amber-500/20 rounded-2xl p-6 shadow-2xl shadow-black/30">
          <h1 className="font-fredoka text-3xl text-amber-100 mb-6 text-center">Panier</h1>

          {items.length === 0 ? (
            <p className="text-amber-200/80 text-center">Votre panier est vide.</p>
          ) : (
            <div className="space-y-4">
              {items.map((it) => (
                <div key={it.id} className="flex items-center justify-between bg-[#6b2d22]/60 rounded-lg p-4 border border-amber-500/20">
                  <div>
                    <div className="font-semibold text-amber-100">{it.nom}</div>
                    <div className="text-amber-200/80 text-sm">{it.qte} × {it.prix.toFixed(2)} €</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-2 py-1 rounded bg-[#814133] hover:bg-[#a74934]">-</button>
                    <button className="px-2 py-1 rounded bg-[#814133] hover:bg-[#a74934]">+</button>
                    <button className="px-3 py-1 rounded bg-[#a74934] hover:bg-[#b85742]">Retirer</button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between pt-4 border-t border-amber-500/20">
                <span className="text-amber-100 font-semibold">Total</span>
                <span className="text-amber-100 font-semibold">{total.toFixed(2)} €</span>
              </div>
              <div className="text-right">
                <button className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold">
                  Passer la commande
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}



