import { useOrderStore, selectStats } from '@/store/useOrderStore'
import { formatNumber } from '@/lib/utils'

export function StatsBar() {
  const stats = useOrderStore(selectStats)

  const cards = [
    { label: 'Total', value: stats.total, color: 'text-slate-100' },
    { label: 'Abertas', value: stats.abertas, color: 'text-blue-400' },
    { label: 'Parciais', value: stats.parciais, color: 'text-amber-400' },
    { label: 'Executadas', value: stats.executadas, color: 'text-emerald-400' },
    { label: 'Canceladas', value: stats.canceladas, color: 'text-slate-500' },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
      {cards.map((c) => (
        <div
          key={c.label}
          className="bg-[#1a2438] border border-blue-400/10 rounded-lg px-4 py-3"
        >
          <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-1">{c.label}</p>
          <p className={`font-mono text-xl font-semibold ${c.color}`}>
            {formatNumber(c.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
