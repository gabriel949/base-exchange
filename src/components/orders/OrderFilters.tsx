import { Search, Plus } from 'lucide-react'
import { useOrderStore } from '@/store/useOrderStore'
import type { OrderStatus, OrderSide } from '@/types/order'

interface OrderFiltersProps {
  onCreateClick: () => void
}

export function OrderFilters({ onCreateClick }: OrderFiltersProps) {
  const { filters, setFilters } = useOrderStore()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar instrumento ou ID..."
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="bg-[#1a2438] border border-blue-400/10 text-slate-200 text-xs pl-8 pr-3 py-2 rounded-lg w-52 focus:outline-none focus:border-blue-500/40 placeholder:text-slate-600"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value as OrderStatus | '' })}
          className="bg-[#1a2438] border border-blue-400/10 text-slate-300 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500/40 cursor-pointer"
        >
          <option value="">Todos os status</option>
          <option value="Aberta">Aberta</option>
          <option value="Parcial">Parcial</option>
          <option value="Executada">Executada</option>
          <option value="Cancelada">Cancelada</option>
        </select>

        <select
          value={filters.side}
          onChange={(e) => setFilters({ side: e.target.value as OrderSide | '' })}
          className="bg-[#1a2438] border border-blue-400/10 text-slate-300 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500/40 cursor-pointer"
        >
          <option value="">Compra e Venda</option>
          <option value="Compra">Compra</option>
          <option value="Venda">Venda</option>
        </select>
      </div>

      <button
        onClick={onCreateClick}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors"
      >
        <Plus size={14} />
        Nova Ordem
      </button>
    </div>
  )
}
