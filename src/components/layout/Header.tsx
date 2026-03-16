interface HeaderProps {
  activeTab: 'orders' | 'book'
  onTabChange: (tab: 'orders' | 'book') => void
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="bg-[#0f1525] border-b border-blue-400/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold text-xs tracking-tight">
              BX
            </div>
            <div>
              <span className="font-semibold text-slate-100 text-sm tracking-wide">BASE Exchange</span>
              <span className="hidden sm:inline text-[11px] text-slate-600 ml-2 uppercase tracking-wider">
                Order Management
              </span>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">Sistema ativo</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 -mb-px">
          {[
            { id: 'orders', label: 'Ordens' },
            { id: 'book', label: 'Book de Ordens' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as 'orders' | 'book')}
              className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
