import { useState, useEffect } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { Header } from '@/components/layout/Header'
import { StatsBar } from '@/components/orders/StatsBar'
import { OrderFilters } from '@/components/orders/OrderFilters'
import { OrderTable } from '@/components/orders/OrderTable'
import { OrderDetail } from '@/components/orders/OrderDetail'
import { CreateOrderModal } from '@/components/orders/CreateOrderModal'
import { CancelOrderModal } from '@/components/orders/CancelOrderModal'
import { OrderBook } from '@/components/orders/OrderBook'
import { useOrderStore } from '@/store/useOrderStore'
import type { Order } from '@/types/order'

export default function App() {
  const [tab, setTab] = useState<'orders' | 'book'>('orders')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const { fetchOrders, error, clearError } = useOrderStore()

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  useEffect(() => {
    if (error) {
      toast.error(error, { duration: 5000 })
      clearError()
    }
  }, [error, clearError])

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-slate-200">
      <Header activeTab={tab} onTabChange={setTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {tab === 'orders' ? (
          <>
            <StatsBar />
            <OrderFilters onCreateClick={() => setShowCreate(true)} />
            <OrderTable
              onRowClick={setSelectedOrder}
              onCancelClick={setCancelTarget}
            />
          </>
        ) : (
          <OrderBook />
        )}
      </main>

      <OrderDetail
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onCancel={(o) => { setSelectedOrder(null); setCancelTarget(o) }}
      />

      <CreateOrderModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />

      <CancelOrderModal
        order={cancelTarget}
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
      />

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a2438',
            color: '#e2e8f0',
            border: '1px solid rgba(99,179,237,0.2)',
            fontSize: '13px',
          },
        }}
      />
    </div>
  )
}
