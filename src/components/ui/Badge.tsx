import { cn } from '@/lib/utils'
import type { OrderSide, OrderStatus } from '@/types/order'

interface StatusBadgeProps {
  status: OrderStatus
  className?: string
}

const statusStyles: Record<OrderStatus, string> = {
  Aberta: 'bg-blue-500/10 text-blue-300 border border-blue-500/20',
  Parcial: 'bg-amber-500/10 text-amber-300 border border-amber-500/20',
  Executada: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
  Cancelada: 'bg-slate-500/10 text-slate-400 border border-slate-500/20',
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium tracking-wide',
        statusStyles[status],
        className,
      )}
    >
      {status}
    </span>
  )
}

interface SideBadgeProps {
  side: OrderSide
  className?: string
}

export function SideBadge({ side, className }: SideBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium',
        side === 'Compra'
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
          : 'bg-red-500/10 text-red-400 border border-red-500/20',
        className,
      )}
    >
      {side}
    </span>
  )
}
