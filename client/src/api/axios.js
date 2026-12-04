import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://16.178.52.113',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const apiRequests = {
  register: async (data) => await api.post('/register', data),
  login: async (data) => await api.post('/login', data),
  googleLogin: async (data) => await api.post('/google-login', data),
  getPlayer: async (tag) => await api.get(`/coc/player/${tag}`),
  recommend: async (data) => await api.post('/ai/recommend', data),
  getCombos: async () => await api.get('/combos'),
  getComboById: async (id) => await api.get(`/combos/${id}`),
  createCombo: async (data) => await api.post('/combos', data),
  updateCombo: async (id, data) => await api.patch(`/combos/${id}`, data),
  deleteCombo: async (id) => await api.delete(`/combos/${id}`),
}

export { apiRequests }

export default api
