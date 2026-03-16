import { useOrderStore } from '@/store/useOrderStore'
import { formatCurrency, formatNumber } from '@/lib/utils'

export function OrderBook() {
  const orders = useOrderStore((s) => s.orders)

  const buys = orders
    .filter((o) => o.side === 'Compra' && (o.status === 'Aberta' || o.status === 'Parcial'))
    .sort((a, b) => b.price - a.price)
    .slice(0, 12)

  const sells = orders
    .filter((o) => o.side === 'Venda' && (o.status === 'Aberta' || o.status === 'Parcial'))
    .sort((a, b) => a.price - b.price)
    .slice(0, 12)

  const maxBuyQty = Math.max(...buys.map((o) => o.remaining), 1)
  const maxSellQty = Math.max(...sells.map((o) => o.remaining), 1)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Bids */}
      <div>
        <p className="text-[11px] uppercase tracking-widest text-emerald-600 mb-3 font-medium">
          Ofertas de Compra
        </p>
        <div className="bg-[#1a2438] border border-blue-400/10 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#151d30] border-b border-blue-400/10">
                <th className="px-4 py-2.5 text-left text-[11px] uppercase tracking-wider text-slate-500 font-medium">Preço</th>
                <th className="px-4 py-2.5 text-right text-[11px] uppercase tracking-wider text-slate-500 font-medium">Quantidade</th>
                <th className="px-4 py-2.5 text-right text-[11px] uppercase tracking-wider text-slate-500 font-medium">Instrumento</th>
              </tr>
            </thead>
            <tbody>
              {buys.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-8 text-slate-600">Sem ofertas</td></tr>
              ) : (
                buys.map((o) => (
                  <tr key={o.id} className="border-b border-blue-400/5 last:border-0 relative">
                    <td className="px-4 py-2.5 relative">
                      <div
                        className="absolute inset-0 bg-emerald-500/5"
                        style={{ width: `${(o.remaining / maxBuyQty) * 100}%` }}
                      />
                      <span className="relative font-mono text-emerald-400 font-medium">
                        {formatCurrency(o.price)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                      {formatNumber(o.remaining)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">{o.instrument}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Asks */}
      <div>
        <p className="text-[11px] uppercase tracking-widest text-red-600 mb-3 font-medium">
          Ofertas de Venda
        </p>
        <div className="bg-[#1a2438] border border-blue-400/10 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#151d30] border-b border-blue-400/10">
                <th className="px-4 py-2.5 text-left text-[11px] uppercase tracking-wider text-slate-500 font-medium">Preço</th>
                <th className="px-4 py-2.5 text-right text-[11px] uppercase tracking-wider text-slate-500 font-medium">Quantidade</th>
                <th className="px-4 py-2.5 text-right text-[11px] uppercase tracking-wider text-slate-500 font-medium">Instrumento</th>
              </tr>
            </thead>
            <tbody>
              {sells.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-8 text-slate-600">Sem ofertas</td></tr>
              ) : (
                sells.map((o) => (
                  <tr key={o.id} className="border-b border-blue-400/5 last:border-0 relative">
                    <td className="px-4 py-2.5 relative">
                      <div
                        className="absolute inset-0 bg-red-500/5"
                        style={{ width: `${(o.remaining / maxSellQty) * 100}%` }}
                      />
                      <span className="relative font-mono text-red-400 font-medium">
                        {formatCurrency(o.price)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-300">
                      {formatNumber(o.remaining)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">{o.instrument}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
