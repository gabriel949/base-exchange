export type OrderSide = 'Compra' | 'Venda'

export type OrderStatus = 'Aberta' | 'Parcial' | 'Executada' | 'Cancelada'

export interface OrderHistory {
  timestamp: string
  event: string
  status: OrderStatus
}

export interface Order {
  id: string
  instrument: string
  side: OrderSide
  price: number
  qty: number
  remaining: number
  status: OrderStatus
  createdAt: string
  updatedAt: string
  history: OrderHistory[]
}

export interface CreateOrderDTO {
  instrument: string
  side: OrderSide
  price: number
  qty: number
}

export interface OrderFilters {
  search: string
  status: OrderStatus | ''
  side: OrderSide | ''
}

export type SortField = keyof Pick<Order, 'id' | 'instrument' | 'side' | 'price' | 'qty' | 'remaining' | 'status' | 'createdAt'>
export type SortDir = 'asc' | 'desc'

export interface SortConfig {
  field: SortField
  dir: SortDir
}

export const INSTRUMENTS = [
  'PETR4', 'VALE3', 'ITUB4', 'BBDC4',
  'ABEV3', 'MGLU3', 'WEGE3', 'RENT3',
  'RADL3', 'SUZB3', 'GGBR4', 'USIM5',
] as const

export type Instrument = typeof INSTRUMENTS[number]
