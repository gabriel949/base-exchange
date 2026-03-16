import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useOrderStore } from '@/store/useOrderStore'
import * as orderService from '@/services/orderService'
import type { Order } from '@/types/order'

vi.mock('@/services/orderService', () => ({
  orderService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}))

const mockOrder: Order = {
  id: '00001',
  instrument: 'PETR4',
  side: 'Compra',
  price: 38.5,
  qty: 100,
  remaining: 100,
  status: 'Aberta',
  createdAt: '2024-06-10T09:00:00.000Z',
  updatedAt: '2024-06-10T09:00:00.000Z',
  history: [{ timestamp: '2024-06-10T09:00:00.000Z', event: 'Ordem criada', status: 'Aberta' }],
}

describe('useOrderStore', () => {
  beforeEach(() => {
    useOrderStore.setState({ orders: [], isLoading: false, error: null })
    vi.clearAllMocks()
  })

  it('fetchOrders populates orders on success', async () => {
    vi.mocked(orderService.orderService.getAll).mockResolvedValue([mockOrder])
    const { result } = renderHook(() => useOrderStore())
    await act(async () => { await result.current.fetchOrders() })
    expect(result.current.orders).toHaveLength(1)
    expect(result.current.orders[0].id).toBe('00001')
    expect(result.current.isLoading).toBe(false)
  })

  it('fetchOrders sets error on failure', async () => {
    vi.mocked(orderService.orderService.getAll).mockRejectedValue(new Error('Network error'))
    const { result } = renderHook(() => useOrderStore())
    await act(async () => { await result.current.fetchOrders() })
    expect(result.current.error).toBeTruthy()
    expect(result.current.orders).toHaveLength(0)
  })

  it('cancelOrder updates status to Cancelada', async () => {
    useOrderStore.setState({ orders: [mockOrder] })
    const cancelled = { ...mockOrder, status: 'Cancelada' as const, remaining: 0 }
    vi.mocked(orderService.orderService.update).mockResolvedValue(cancelled)
    const { result } = renderHook(() => useOrderStore())
    await act(async () => { await result.current.cancelOrder('00001') })
    expect(result.current.orders[0].status).toBe('Cancelada')
  })

  it('setFilters updates filter state', () => {
    const { result } = renderHook(() => useOrderStore())
    act(() => { result.current.setFilters({ status: 'Aberta' }) })
    expect(result.current.filters.status).toBe('Aberta')
  })

  it('setSort toggles direction on same field', () => {
    const { result } = renderHook(() => useOrderStore())
    act(() => { result.current.setSort('price') })
    expect(result.current.sort).toEqual({ field: 'price', dir: 'asc' })
    act(() => { result.current.setSort('price') })
    expect(result.current.sort).toEqual({ field: 'price', dir: 'desc' })
  })

  it('clearError resets error to null', () => {
    useOrderStore.setState({ error: 'some error' })
    const { result } = renderHook(() => useOrderStore())
    act(() => { result.current.clearError() })
    expect(result.current.error).toBeNull()
  })
})
