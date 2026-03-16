import { Modal } from '@/components/ui/Modal'
import { StatusBadge, SideBadge } from '@/components/ui/Badge'
import { formatCurrency, formatNumber, formatDateTimeFull } from '@/lib/utils'
import type { Order } from '@/types/order'

interface OrderDetailProps {
  order: Order | null
  open: boolean
  onClose: () => void
  onCancel: (order: Order) => void
}

export function OrderDetail({ order, open, onClose, onCancel }: OrderDetailProps) {
  if (!order) return null

  const pct = order.qty > 0
    ? Math.round(((order.qty - order.remaining) / order.qty) * 100)
    : 100

  const canCancel = order.status === 'Aberta' || order.status === 'Parcial'

  return (
    <Modal open={open} onClose={onClose} title={`Detalhes da Ordem #${order.id}`} className="max-w-lg">
      <div className="space-y-5">
        {/* Header badges */}
        <div className="flex items-center gap-2">
          <SideBadge side={order.side} />
          <StatusBadge status={order.status} />
          <span className="ml-auto font-mono text-lg font-semibold text-slate-100">{order.instrument}</span>
        </div>

        {/* Info grid */}
        <div className="bg-[#151d30] rounded-lg p-4 space-y-2.5">
          {[
            { label: 'Preço', value: formatCurrency(order.price) },
            { label: 'Quantidade total', value: formatNumber(order.qty) },
            { label: 'Quantidade restante', value: formatNumber(order.remaining) },
            { label: 'Criada em', value: formatDateTimeFull(order.createdAt) },
            { label: 'Atualizada em', value: formatDateTimeFull(order.updatedAt) },
          ].map((row) => (
            <div key={row.label} className="flex justify-between text-sm border-b border-blue-400/5 pb-2 last:border-0 last:pb-0">
              <span className="text-slate-500">{row.label}</span>
              <span className="font-mono text-slate-200 text-right">{row.value}</span>
            </div>
          ))}
        </div>

        {/* Execution progress */}
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Progresso de execução</span>
            <span className="font-mono text-slate-300">{pct}%</span>
          </div>
          <div className="h-2 bg-[#151d30] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                background: order.side === 'Compra' ? '#10b981' : '#ef4444',
              }}
            />
          </div>
        </div>

        {/* History */}
        <div>
          <p className="text-[11px] uppercase tracking-widest text-slate-600 mb-3">
            Histórico de Status
          </p>
          <div className="space-y-0">
            {[...order.history].reverse().map((h, i) => (
              <div key={i} className="flex gap-3 items-start pb-3 border-b border-blue-400/5 last:border-0 last:pb-0">
                <div className="flex flex-col items-center pt-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-0.5 flex-shrink-0" />
                  {i < order.history.length - 1 && (
                    <div className="w-px flex-1 bg-blue-400/10 mt-1" style={{ minHeight: 16 }} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300">{h.event}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-[11px] text-slate-600">
                      {formatDateTimeFull(h.timestamp)}
                    </span>
                    <StatusBadge status={h.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cancel button */}
        {canCancel && (
          <button
            onClick={() => { onClose(); onCancel(order) }}
            className="w-full border border-red-500/30 text-red-400 hover:bg-red-500/10 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            Cancelar esta Ordem
          </button>
        )}
      </div>
    </Modal>
  )
}
