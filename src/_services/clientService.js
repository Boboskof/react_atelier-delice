import axios from 'axios';

// Utilise Axios et pointe sur la base API via variable d'env
// Pour coller à tes routes, défini: VITE_API_URL=http://localhost:3000/
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const httpClient = axios.create({
  baseURL,
  timeout: 15000,
  // Ne pas fixer Content-Type ici; laisse Axios le définir (JSON vs multipart)
});


export default httpClient;


