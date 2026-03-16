import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { useOrderStore, selectFilteredOrders } from '@/store/useOrderStore'
import { StatusBadge, SideBadge } from '@/components/ui/Badge'
import { formatCurrency, formatNumber, formatDateTime } from '@/lib/utils'
import type { Order, SortField } from '@/types/order'

interface OrderTableProps {
  onRowClick: (order: Order) => void
  onCancelClick: (order: Order) => void
}

const COLUMNS: { label: string; field: SortField; className?: string }[] = [
  { label: 'ID', field: 'id' },
  { label: 'Instrumento', field: 'instrument' },
  { label: 'Lado', field: 'side' },
  { label: 'Preço', field: 'price' },
  { label: 'Qtd. Total', field: 'qty' },
  { label: 'Restante', field: 'remaining' },
  { label: 'Status', field: 'status' },
  { label: 'Data/Hora', field: 'createdAt' },
]

function SortIcon({ field, sort }: { field: SortField; sort: { field: SortField; dir: 'asc' | 'desc' } }) {
  if (sort.field !== field) return <ChevronsUpDown size={12} className="text-slate-600" />
  return sort.dir === 'asc'
    ? <ChevronUp size={12} className="text-blue-400" />
    : <ChevronDown size={12} className="text-blue-400" />
}

export function OrderTable({ onRowClick, onCancelClick }: OrderTableProps) {
  const filtered = useOrderStore(selectFilteredOrders)
  const { sort, setSort, isLoading } = useOrderStore()

  if (isLoading && filtered.length === 0) {
    return (
      <div className="bg-[#1a2438] border border-blue-400/10 rounded-xl flex items-center justify-center h-48">
        <p className="text-slate-500 text-sm animate-pulse">Carregando ordens...</p>
      </div>
    )
  }

  return (
    <div className="bg-[#1a2438] border border-blue-400/10 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-[#151d30]">
              {COLUMNS.map((col) => (
                <th
                  key={col.field}
                  onClick={() => setSort(col.field)}
                  className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-slate-500 font-medium cursor-pointer hover:text-slate-300 transition-colors select-none whitespace-nowrap border-b border-blue-400/10"
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    <SortIcon field={col.field} sort={sort} />
                  </span>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-blue-400/10">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-12 text-slate-600 text-sm">
                  Nenhuma ordem encontrada
                </td>
              </tr>
            ) : (
              filtered.map((order) => {
                const pct = order.qty > 0 ? Math.round(((order.qty - order.remaining) / order.qty) * 100) : 100
                const canCancel = order.status === 'Aberta' || order.status === 'Parcial'

                return (
                  <tr
                    key={order.id}
                    onClick={() => onRowClick(order)}
                    className="border-b border-blue-400/5 hover:bg-blue-500/5 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500">#{order.id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-100">{order.instrument}</td>
                    <td className="px-4 py-3"><SideBadge side={order.side} /></td>
                    <td className="px-4 py-3 font-mono text-slate-200">{formatCurrency(order.price)}</td>
                    <td className="px-4 py-3 font-mono text-slate-300">{formatNumber(order.qty)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-300">{formatNumber(order.remaining)}</span>
                        <div className="w-14 h-1 bg-[#0f1525] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              background: order.side === 'Compra' ? '#10b981' : '#ef4444',
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 text-slate-500 font-mono whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {canCancel ? (
                        <button
                          onClick={() => onCancelClick(order)}
                          className="text-red-400 border border-red-500/20 hover:bg-red-500/10 px-2.5 py-1 rounded text-[11px] font-medium transition-colors"
                        >
                          Cancelar
                        </button>
                      ) : (
                        <span className="text-slate-700">—</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
