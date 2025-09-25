export default function CarteProduit({ titre = "Nom du produit", prix = "00,00 €", image = "", etiquette = "Nouveau", voirHref, onAdd }) {
  return (
    <div className="group bg-[#7a3326]/40  border border-amber-500/20 rounded-xl overflow-hidden shadow-lg shadow-black/20 hover:shadow-amber-900/30 transition-shadow">
      <div className="relative aspect-[4/3] bg-[#2a140f]">
        {image ? (
          <img src={image} alt={titre} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-amber-300/50">Image</div>
        )}
        {etiquette && (
          <span className="absolute top-2 left-2 bg-amber-300 text-[#472017] text-xs font-semibold px-2 py-1 rounded">
            {etiquette}
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-fredoka text-amber-100 text-lg mb-1">{titre}</h3>
        <div className="flex items-center justify-between gap-2">
          <span className="text-amber-200/90">{prix}</span>
          <div className="ml-auto flex items-center gap-2">
            {voirHref && (
              <a href={voirHref} className="bg-[#6b2d22] hover:bg-[#814133] text-amber-100 text-sm rounded-md px-3 py-1.5">Voir</a>
            )}
            {/* <button onClick={onAdd} className="bg-[#a74934] hover:bg-[#b85742] text-white text-sm rounded-md px-3 py-1.5">Ajouter au panier</button> */}
          </div>
        </div>
      </div>
    </div>
  )
}





