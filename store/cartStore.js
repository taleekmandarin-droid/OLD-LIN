import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, size, quantity) => {
        const existingItem = get().items.find(
          item => item._id === product._id && item.size === size
        )
        
        if (existingItem) {
          set({
            items: get().items.map(item =>
              item._id === product._id && item.size === size
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          })
        } else {
          set({
            items: [...get().items, { ...product, size, quantity }]
          })
        }
      },
      
      removeItem: (id, size) => {
        set({
          items: get().items.filter(item => !(item._id === id && item.size === size))
        })
      },
      
      updateQuantity: (id, size, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id, size)
          return
        }
        set({
          items: get().items.map(item =>
            item._id === id && item.size === size
              ? { ...item, quantity }
              : item
          )
        })
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      },
      
      getTotalPrice: () => {
        return get().items.reduce((total, item) => {
          const price = item.salePrice || item.price
          return total + (price * item.quantity)
        }, 0)
      }
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)