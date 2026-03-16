import axios from 'axios'
import type { Order, CreateOrderDTO } from '@/types/order'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const orderService = {
  getAll: async (): Promise<Order[]> => {
    const { data } = await api.get<Order[]>('/orders?_sort=createdAt&_order=desc')
    return data
  },

  getById: async (id: string): Promise<Order> => {
    const { data } = await api.get<Order>(`/orders/${id}`)
    return data
  },

  create: async (dto: CreateOrderDTO & { id: string; remaining: number; status: string; createdAt: string; updatedAt: string; history: object[] }): Promise<Order> => {
    const { data } = await api.post<Order>('/orders', dto)
    return data
  },

  update: async (id: string, patch: Partial<Order>): Promise<Order> => {
    const { data } = await api.patch<Order>(`/orders/${id}`, patch)
    return data
  },
}
