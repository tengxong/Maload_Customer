export const state = () => ({
    allData:{},
    carts:[],
    summary:{},
    cartCount: 0
})

export const mutations = {
    setCart(state, cart) {
        state.carts = cart
    },
    setSummary(state, summary) {
        state.summary = summary
    },
    setAllData(state, allData) {
        state.allData = allData
    },
    setCartCount(state, count) {
        state.cartCount = count
    },
    clearCart(state) {
        state.carts = []
        state.summary = {}
    }
}

export const actions = {
    async fetchCart({ commit }, { customerId, bookingId, tableId }) {
        try {
          if (!customerId) {
            console.log('No customer ID provided for cart fetch')
            commit('clearCart')
            return
          }
          
          const response = await this.$axios.get(`/cart/customer/${customerId}?bookingId=${bookingId}&tableId=${tableId}`)
          const data = response.data.data
        //   console.log(data)
          commit('setCart', data.items || [])
          commit('setSummary', data.summary || {})
          commit('setCartCount', data.items.length || 0)
        //   return data
        } catch (error) {
          console.error('Error fetching cart:', error)
          // Clear cart on error instead of throwing
          commit('clearCart')
          // Don't throw error to prevent 500
        }
      },
      
      clearCart({ commit }) {
        commit('clearCart')
      }
}

