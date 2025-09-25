import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function AddImage() {
  const [alt, setAlt] = useState("");
  const [image, setImage] = useState(null);
  const [avatar, setAvatar] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    let formData = new FormData();
    formData.append("alt", alt);
    if (image) {
      if (avatar) {
        formData.append("avatar", image);
      } else {
        formData.append("image", image);
      }
    }
    const config = {headers: {'Content-Type': 'multipart/form-data'}};

    try {
      const data = await axios.post("http://localhost:3000/image/new", formData, config);
      navigate("/mediatheque");
      console.log(data);

    } catch (error) {
      setError(error);
    }
  }


  return (
    <div className="min-h-screen text-white bg-gradient-to-r from-amber-900 via-amber-200 to-amber-900">
      <div className="max-w-screen-md mx-auto px-4 py-10">

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6">
            <p className="text-red-300">{String(error?.response?.data?.message || error.message || error)}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[#814133]/30 backdrop-blur-sm rounded-2xl border border-amber-500/20 p-6 md:p-10 shadow-2xl shadow-black/30">
          <div className="text-center mb-6">
            <h1 className="font-fredoka text-3xl md:text-4xl font-semibold text-amber-900">Ajouter une image</h1>
            <p className="text-amber-200/80 mt-1">Renseigne une description et choisis un fichier.</p>
          </div>
          <div className="mb-5">
            <label htmlFor="alt" className="block mb-2 text-sm font-medium text-amber-200">Descriptif</label>
            <input
              id="alt"
              name="alt"
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Ex: Entremets chocolat praliné..."
              className="block w-full rounded-md border border-transparent bg-[#6b2d22] text-amber-50 placeholder-amber-200/60 focus:ring-2 focus:ring-amber-300 focus:border-transparent px-3 py-2"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="image" className="block mb-2 text-sm font-medium text-amber-200">Fichier</label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
              className="block w-full text-amber-200 file:mr-4 file:rounded-md file:border-0 file:bg-[#a74934] file:text-white file:px-4 file:py-2 file:font-medium file:flex file:items-center file:justify-center file:w-40 hover:file:bg-[#b85742] cursor-pointer"
            />
            {image && (
              <p className="text-xs text-amber-200/70 mt-2">Fichier sélectionné: {image.name}</p>
            )}
            <label className="mt-3 inline-flex items-center gap-2 text-amber-200">
              <input
                type="checkbox"
                checked={avatar}
                onChange={(e) => setAvatar(e.target.checked)}
                className="h-4 w-4 rounded border-amber-400 text-amber-300 focus:ring-amber-300"
              />
              <span>Utiliser comme avatar</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="btn-gouttes inline-flex items-center gap-2 rounded-md bg-[#a74934] hover:bg-[#b85742] px-4 py-2 text-white font-semibold transition"
            >
              Enregistrer
            </button>
            <button
              type="button"
              onClick={() => navigate('/mediatheque')}
              className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 px-4 py-2 text-amber-200 hover:bg-[#6b2d22] transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}