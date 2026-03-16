import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type {
  Order,
  CreateOrderDTO,
  OrderFilters,
  SortConfig,
} from '@/types/order'
import { orderService } from '@/services/orderService'
import { matchOrder } from '@/services/matchingEngine'

interface OrderState {
  orders: Order[]
  filters: OrderFilters
  sort: SortConfig
  isLoading: boolean
  error: string | null

  // Actions
  fetchOrders: () => Promise<void>
  createOrder: (dto: CreateOrderDTO) => Promise<void>
  cancelOrder: (id: string) => Promise<void>
  setFilters: (filters: Partial<OrderFilters>) => void
  setSort: (field: SortConfig['field']) => void
  clearError: () => void
}

export const useOrderStore = create<OrderState>()(
  devtools(
    (set, get) => ({
      orders: [],
      filters: { search: '', status: '', side: '' },
      sort: { field: 'createdAt', dir: 'desc' },
      isLoading: false,
      error: null,

      fetchOrders: async () => {
        set({ isLoading: true, error: null })
        try {
          const orders = await orderService.getAll()
          set({ orders, isLoading: false })
        } catch {
          set({ error: 'Falha ao carregar ordens. Verifique se o servidor está rodando.', isLoading: false })
        }
      },

      createOrder: async (dto: CreateOrderDTO) => {
        set({ isLoading: true, error: null })
        try {
          const { orders } = get()
          const { newOrder, updatedCounterparts } = matchOrder(dto, orders)

          // Persist new order
          const created = await orderService.create({
            ...newOrder,
          })

          // Persist updated counterparts
          await Promise.all(
            updatedCounterparts.map((o) =>
              orderService.update(o.id, {
                remaining: o.remaining,
                status: o.status,
                updatedAt: o.updatedAt,
                history: o.history,
              }),
            ),
          )

          // Update local state
          set((state) => {
            const updated = state.orders.map((o) => {
              const counterpart = updatedCounterparts.find((c) => c.id === o.id)
              return counterpart ?? o
            })
            return { orders: [created, ...updated], isLoading: false }
          })
        } catch {
          set({ error: 'Falha ao criar ordem.', isLoading: false })
        }
      },

      cancelOrder: async (id: string) => {
        set({ isLoading: true, error: null })
        try {
          const now = new Date().toISOString()
          const order = get().orders.find((o) => o.id === id)
          if (!order) throw new Error('Ordem não encontrada')

          const updatedHistory = [
            ...order.history,
            {
              timestamp: now,
              event: 'Ordem cancelada pelo usuário',
              status: 'Cancelada' as const,
            },
          ]

          const updated = await orderService.update(id, {
            status: 'Cancelada',
            remaining: 0,
            updatedAt: now,
            history: updatedHistory,
          })

          set((state) => ({
            orders: state.orders.map((o) => (o.id === id ? updated : o)),
            isLoading: false,
          }))
        } catch {
          set({ error: 'Falha ao cancelar ordem.', isLoading: false })
        }
      },

      setFilters: (filters) => {
        set((state) => ({ filters: { ...state.filters, ...filters } }))
      },

      setSort: (field) => {
        set((state) => ({
          sort: {
            field,
            dir: state.sort.field === field && state.sort.dir === 'asc' ? 'desc' : 'asc',
          },
        }))
      },

      clearError: () => set({ error: null }),
    }),
    { name: 'OrderStore' },
  ),
)

// Derived selectors (outside store to avoid re-render loops)
export function selectFilteredOrders(state: OrderState): Order[] {
  const { orders, filters, sort } = state
  const search = filters.search.toLowerCase()

  const filtered = orders.filter((o) => {
    if (search && !o.instrument.toLowerCase().includes(search) && !o.id.includes(search)) return false
    if (filters.status && o.status !== filters.status) return false
    if (filters.side && o.side !== filters.side) return false
    return true
  })

  return [...filtered].sort((a, b) => {
    const valA = a[sort.field] ?? ''
    const valB = b[sort.field] ?? ''
    const cmp = typeof valA === 'number' && typeof valB === 'number'
      ? valA - valB
      : String(valA).localeCompare(String(valB))
    return sort.dir === 'asc' ? cmp : -cmp
  })
}

export function selectStats(state: OrderState) {
  const { orders } = state
  return {
    total: orders.length,
    abertas: orders.filter((o) => o.status === 'Aberta').length,
    parciais: orders.filter((o) => o.status === 'Parcial').length,
    executadas: orders.filter((o) => o.status === 'Executada').length,
    canceladas: orders.filter((o) => o.status === 'Cancelada').length,
  }
}
