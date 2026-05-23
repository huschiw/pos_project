'use client'
import { create } from 'zustand'
import type { CartItem, Menu, OrderType } from '@/types'

interface CartStore {
  items: CartItem[]
  orderType: OrderType
  tableId: string | null
  tableName: string | null
  addItem: (menu: Menu) => void
  removeItem: (menuId: string) => void
  updateQuantity: (menuId: string, quantity: number) => void
  updateNote: (menuId: string, note: string) => void
  setOrderType: (type: OrderType) => void
  setTable: (id: string, name: string) => void
  clearCart: () => void
  total: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  orderType: 'dine_in',
  tableId: null,
  tableName: null,

  addItem: (menu) => {
    const existing = get().items.find((i) => i.menu.id === menu.id)
    if (existing) {
      set((state) => ({
        items: state.items.map((i) =>
          i.menu.id === menu.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      }))
    } else {
      set((state) => ({ items: [...state.items, { menu, quantity: 1, note: '' }] }))
    }
  },

  removeItem: (menuId) => {
    set((state) => ({ items: state.items.filter((i) => i.menu.id !== menuId) }))
  },

  updateQuantity: (menuId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuId)
      return
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.menu.id === menuId ? { ...i, quantity } : i
      ),
    }))
  },

  updateNote: (menuId, note) => {
    set((state) => ({
      items: state.items.map((i) =>
        i.menu.id === menuId ? { ...i, note } : i
      ),
    }))
  },

  setOrderType: (type) => set({ orderType: type }),

  setTable: (id, name) => set({ tableId: id, tableName: name }),

  clearCart: () => set({ items: [], tableId: null, tableName: null, orderType: 'dine_in' }),

  total: () => get().items.reduce((sum, i) => sum + i.menu.price * i.quantity, 0),
}))
