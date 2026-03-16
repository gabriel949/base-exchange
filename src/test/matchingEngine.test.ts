import { describe, it, expect } from 'vitest'
import { matchOrder } from '@/services/matchingEngine'
import type { Order } from '@/types/order'

function makeOrder(overrides: Partial<Order> & { id: string }): Order {
  return {
    instrument: 'PETR4',
    side: 'Venda',
    price: 38.5,
    qty: 100,
    remaining: 100,
    status: 'Aberta',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    history: [],
    ...overrides,
  }
}

describe('matchingEngine', () => {
  it('creates a new order with status Aberta when no counterpart exists', () => {
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [],
    )
    expect(newOrder.status).toBe('Aberta')
    expect(newOrder.remaining).toBe(100)
    expect(updatedCounterparts).toHaveLength(0)
  })

  it('fully executes both orders when quantities match exactly', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 38.5, qty: 100, remaining: 100 })
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Executada')
    expect(newOrder.remaining).toBe(0)
    expect(updatedCounterparts[0].status).toBe('Executada')
    expect(updatedCounterparts[0].remaining).toBe(0)
  })

  it('sets new order to Parcial when buy qty > sell qty', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 38.0, qty: 60, remaining: 60 })
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Parcial')
    expect(newOrder.remaining).toBe(40)
    expect(updatedCounterparts[0].status).toBe('Executada')
    expect(updatedCounterparts[0].remaining).toBe(0)
  })

  it('sets counterpart to Parcial when sell qty > buy qty', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 38.0, qty: 200, remaining: 200 })
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Executada')
    expect(newOrder.remaining).toBe(0)
    expect(updatedCounterparts[0].status).toBe('Parcial')
    expect(updatedCounterparts[0].remaining).toBe(100)
  })

  it('does not match orders from different instruments', () => {
    const sell = makeOrder({ id: '00001', instrument: 'VALE3', side: 'Venda', price: 38.5 })
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Aberta')
    expect(updatedCounterparts).toHaveLength(0)
  })

  it('does not match when buy price is below sell price', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 40.0 })
    const { newOrder } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Aberta')
  })

  it('matches buy at aggressive price (buy price > sell price)', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 37.0, qty: 100, remaining: 100 })
    const { newOrder } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 40.0, qty: 100 },
      [sell],
    )
    expect(newOrder.status).toBe('Executada')
  })

  it('does not match cancelled or executed orders', () => {
    const cancelled = makeOrder({ id: '00001', side: 'Venda', price: 38.5, status: 'Cancelada' })
    const executed = makeOrder({ id: '00002', side: 'Venda', price: 38.5, status: 'Executada', remaining: 0 })
    const { newOrder } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [cancelled, executed],
    )
    expect(newOrder.status).toBe('Aberta')
  })

  it('matches against multiple counterparts in price-time priority', () => {
    const sells = [
      makeOrder({ id: '00001', side: 'Venda', price: 38.0, qty: 40, remaining: 40 }),
      makeOrder({ id: '00002', side: 'Venda', price: 37.5, qty: 40, remaining: 40 }),
      makeOrder({ id: '00003', side: 'Venda', price: 39.0, qty: 40, remaining: 40 }),
    ]
    const { newOrder, updatedCounterparts } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 39.0, qty: 80 },
      sells,
    )
    // Should match cheapest first: 37.5 (40) + 38.0 (40) = 80 -> fully executed
    expect(newOrder.status).toBe('Executada')
    expect(newOrder.remaining).toBe(0)
    expect(updatedCounterparts).toHaveLength(2)
    const ids = updatedCounterparts.map((o) => o.id)
    expect(ids).toContain('00001')
    expect(ids).toContain('00002')
  })

  it('appends history entries on each event', () => {
    const sell = makeOrder({ id: '00001', side: 'Venda', price: 38.5, qty: 100, remaining: 100 })
    const { newOrder } = matchOrder(
      { instrument: 'PETR4', side: 'Compra', price: 38.5, qty: 100 },
      [sell],
    )
    expect(newOrder.history.length).toBeGreaterThanOrEqual(2)
    expect(newOrder.history[0].status).toBe('Aberta')
    expect(newOrder.history[newOrder.history.length - 1].status).toBe('Executada')
  })
})
