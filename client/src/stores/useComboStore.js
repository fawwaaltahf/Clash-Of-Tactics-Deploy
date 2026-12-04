import { create } from 'zustand'
import api from '../api/axios'

const useComboStore = create((set) => ({
  combos: [],
  comboDetail: null,
  loading: false,
  error: '',

  fetchCombos: async () => {
    set({ loading: true, error: '' })
    try {
      const response = await api.get('/combos')
      set({ combos: response.data, loading: false })
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal mengambil daftar combo.'
      set({ error: message, loading: false })
      throw error
    }
  },

  fetchComboById: async (id) => {
    set({ loading: true, error: '', comboDetail: null })
    try {
      const response = await api.get(`/combos/${id}`)
      set({ comboDetail: response.data, loading: false })
      return response.data
    } catch (error) {
      const message = error.response?.data?.message || 'Gagal mengambil detail combo.'
      set({ error: message, loading: false })
      throw error
    }
  },
}))

export default useComboStore
