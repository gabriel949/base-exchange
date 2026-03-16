import { Modal } from '@/components/ui/Modal'
import { StatusBadge, SideBadge } from '@/components/ui/Badge'
import { useOrderStore } from '@/store/useOrderStore'
import { formatCurrency, formatNumber } from '@/lib/utils'
import type { Order } from '@/types/order'
import { AlertTriangle } from 'lucide-react'

interface CancelOrderModalProps {
  order: Order | null
  open: boolean
  onClose: () => void
}

export function CancelOrderModal({ order, open, onClose }: CancelOrderModalProps) {
  const { cancelOrder, isLoading } = useOrderStore()

  if (!order) return null

  const handleConfirm = async () => {
    await cancelOrder(order.id)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Cancelar Ordem">
      <div className="space-y-5">
        <div className="flex items-start gap-3 bg-red-500/8 border border-red-500/20 rounded-lg px-4 py-3">
          <AlertTriangle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-300">
            Esta ação é irreversível. A ordem será cancelada imediatamente e não poderá ser reativada.
          </p>
        </div>

        <div className="bg-[#151d30] rounded-lg p-4 space-y-2.5">
          {[
            { label: 'ID', value: `#${order.id}` },
            { label: 'Instrumento', value: order.instrument },
            { label: 'Lado', value: <SideBadge side={order.side} /> },
            { label: 'Status atual', value: <StatusBadge status={order.status} /> },
            { label: 'Preço', value: formatCurrency(order.price) },
            { label: 'Qtd. restante', value: formatNumber(order.remaining) },
          ].map((row) => (
            <div key={row.label} className="flex justify-between items-center text-sm border-b border-blue-400/5 pb-2 last:border-0 last:pb-0">
              <span className="text-slate-500">{row.label}</span>
              <span className="font-mono text-slate-200">{row.value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-blue-400/10 text-slate-400 hover:text-slate-200 py-2.5 rounded-lg text-sm transition-colors"
          >
            Voltar
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className="flex-1 bg-red-600/80 hover:bg-red-600 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            {isLoading ? 'Cancelando...' : 'Confirmar Cancelamento'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
