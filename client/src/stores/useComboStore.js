import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { devtools } from 'zustand/middleware'
import { apiRequests } from '../api/axios'

const useComboStore = create(
  devtools(
    immer((set) => ({
      combos: [],
      comboDetail: null,
      loading: false,
      error: '',

      fetchCombos: async () => {
        set((state) => {
          state.loading = true
          state.error = ''
        }, false, 'combos/fetchCombosStart')
        try {
          const response = await apiRequests.getCombos()
          set((state) => {
            state.combos = response.data
            state.loading = false
          }, false, 'combos/fetchCombosSuccess')
          return response.data
        } catch (error) {
          const message = error.response?.data?.message || 'Gagal mengambil daftar combo.'
          set((state) => {
            state.error = message
            state.loading = false
          }, false, 'combos/fetchCombosError')
          throw error
        }
      },

      fetchComboById: async (id) => {
        set((state) => {
          state.loading = true
          state.error = ''
          state.comboDetail = null
        }, false, 'combos/fetchComboByIdStart')
        try {
          const response = await apiRequests.getComboById(id)
          set((state) => {
            state.comboDetail = response.data
            state.loading = false
          }, false, 'combos/fetchComboByIdSuccess')
          return response.data
        } catch (error) {
          const message = error.response?.data?.message || 'Gagal mengambil detail combo.'
          set((state) => {
            state.error = message
            state.loading = false
          }, false, 'combos/fetchComboByIdError')
          throw error
        }
      },
    })),
  ),
)

export default useComboStore
