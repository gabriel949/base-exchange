import type { Order, CreateOrderDTO, OrderHistory } from '@/types/order'

function generateId(orders: Order[]): string {
  const maxNum = orders.reduce((max, o) => {
    const n = parseInt(o.id, 10)
    return n > max ? n : max
  }, 0)
  return String(maxNum + 1).padStart(5, '0')
}

export interface MatchResult {
  newOrder: Order
  updatedCounterparts: Order[]
}

/**
 * Matching engine: matches a new order against existing open/partial orders.
 * - Buy orders match against Sell orders with price <= buy price (aggressive buy)
 * - Sell orders match against Buy orders with price >= sell price (aggressive sell)
 * - Counterparts are sorted by best price then FIFO
 */
export function matchOrder(dto: CreateOrderDTO, existingOrders: Order[]): MatchResult {
  const now = new Date().toISOString()

  const newOrder: Order = {
    id: generateId(existingOrders),
    instrument: dto.instrument,
    side: dto.side,
    price: dto.price,
    qty: dto.qty,
    remaining: dto.qty,
    status: 'Aberta',
    createdAt: now,
    updatedAt: now,
    history: [{ timestamp: now, event: 'Ordem criada', status: 'Aberta' }],
  }

  const oppSide = dto.side === 'Compra' ? 'Venda' : 'Compra'

  const eligible = existingOrders
    .filter(
      (o) =>
        o.instrument === dto.instrument &&
        o.side === oppSide &&
        (o.status === 'Aberta' || o.status === 'Parcial') &&
        (dto.side === 'Compra' ? o.price <= dto.price : o.price >= dto.price),
    )
    .sort((a, b) =>
      dto.side === 'Compra' ? a.price - b.price : b.price - a.price,
    )

  const updatedCounterparts: Order[] = []

  for (const counterpart of eligible) {
    if (newOrder.remaining <= 0) break

    const traded = Math.min(newOrder.remaining, counterpart.remaining)
    const matchNow = new Date().toISOString()

    // Update counterpart
    const newCounterRemaining = counterpart.remaining - traded
    const counterStatus = newCounterRemaining === 0 ? 'Executada' : 'Parcial'
    const counterHistory: OrderHistory[] = [
      ...counterpart.history,
      {
        timestamp: matchNow,
        event:
          counterStatus === 'Executada'
            ? `Ordem totalmente executada — ${traded} unidades a R$ ${counterpart.price.toFixed(2)}`
            : `Execução parcial — ${traded} unidades a R$ ${counterpart.price.toFixed(2)}`,
        status: counterStatus,
      },
    ]

    updatedCounterparts.push({
      ...counterpart,
      remaining: newCounterRemaining,
      status: counterStatus,
      updatedAt: matchNow,
      history: counterHistory,
    })

    // Update new order
    newOrder.remaining -= traded

    const newStatus = newOrder.remaining === 0 ? 'Executada' : 'Parcial'
    newOrder.history.push({
      timestamp: matchNow,
      event:
        newStatus === 'Executada'
          ? `Ordem totalmente executada — ${traded} unidades a R$ ${counterpart.price.toFixed(2)}`
          : `Execução parcial — ${traded} unidades a R$ ${counterpart.price.toFixed(2)}`,
      status: newStatus,
    })
    newOrder.status = newStatus
    newOrder.updatedAt = matchNow
  }

  return { newOrder, updatedCounterparts }
}
