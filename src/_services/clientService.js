import axios from 'axios';

// Utilise Axios et pointe sur la base API via variable d'env
// Pour coller à tes routes, défini: VITE_API_URL=http://localhost:3000/
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const httpClient = axios.create({
  baseURL,
  timeout: 15000,
  // Ne pas fixer Content-Type ici; laisse Axios le définir (JSON vs multipart)
});

// Intercepteur de réponses pour traduire/simplifier les erreurs en français
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    try {
      const data = error?.response?.data
      // Texte brut renvoyé par l'API
      const rawMessage = typeof data === 'string' ? data : (data?.message || data?.error || '')
      let message = rawMessage || 'Une erreur est survenue.'
      // Traductions/réécritures simples
      const replacements = [
        { from: /Unauthorized|401/gi, to: 'Accès non autorisé. Merci de vous reconnecter.' },
        { from: /Forbidden|403/gi, to: 'Accès interdit.' },
        { from: /Not Found|404/gi, to: 'Ressource introuvable.' },
        { from: /Bad Request|400/gi, to: 'Requête invalide.' },
        { from: /Internal Server Error|500/gi, to: 'Erreur interne du serveur.' },
        { from: /must be an array/gi, to: 'doit être une liste (séparée par des virgules ou retours à la ligne).' },
        { from: /is not allowed/gi, to: "n'est pas autorisé." },
        { from: /"poste" must be one of/gi, to: 'Le poste doit être parmi la liste autorisée.' },
      ]
      replacements.forEach((r) => { message = message.replace(r.from, r.to) })
      // Attacher le message traduit puis rejeter
      error.translatedMessage = message
    } catch {}
    return Promise.reject(error)
  }
)

export default httpClient;


