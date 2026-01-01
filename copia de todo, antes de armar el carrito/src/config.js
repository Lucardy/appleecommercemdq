// Configuración de la API
const API_URL = process.env.NODE_ENV === 'production' 
  ? 'https://www.appleecommercemdq.com/api'  // URL de producción
  : 'http://localhost/appleecommercemdq/api'; // URL de desarrollo

export default API_URL; 