'use client'
import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { Order, OrderStatus, PaymentStatus } from '@/types'

interface Props {
  initialOrders: Order[]
}

const orderStatusLabel: Record<OrderStatus, string> = {
  pending: 'รอทำ',
  cooking: 'กำลังทำ',
  done: 'เสร็จแล้ว',
}
const orderStatusVariant: Record<OrderStatus, 'warning' | 'info' | 'success'> = {
  pending: 'warning',
  cooking: 'info',
  done: 'success',
}
const paymentVariant: Record<PaymentStatus, 'success' | 'danger'> = {
  paid: 'success',
  unpaid: 'danger',
}

export default function OrdersClient({ initialOrders }: Props) {
  const [orders] = useState<Order[]>(initialOrders)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | PaymentStatus>('all')

  const filtered = orders.filter((o) => filter === 'all' || o.payment_status === filter)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">ออเดอร์ทั้งหมด</h1>
          <p className="text-amber-600 text-sm mt-1">{filtered.length} รายการ</p>
        </div>
        <div className="flex gap-2">
          {(['all', 'unpaid', 'paid'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-amber-500 text-white' : 'bg-white border border-amber-200 text-amber-700 hover:bg-amber-50'}`}
            >
              {{ all: 'ทั้งหมด', unpaid: 'ค้างชำระ', paid: 'ชำระแล้ว' }[f]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">ไม่มีออเดอร์</div>
        )}
        {filtered.map((order) => {
          const isOpen = expanded === order.id
          const table = (order.restaurant_tables as { table_number: string } | null)?.table_number
          const creator = (order.profiles as { full_name: string } | null)?.full_name

          return (
            <Card key={order.id} className="p-0 overflow-hidden">
              <button
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-amber-50/50 transition-all"
                onClick={() => setExpanded(isOpen ? null : order.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-amber-900 text-sm">
                      #{order.id.slice(-6).toUpperCase()}
                    </span>
                    {table && <span className="text-xs text-gray-500">โต๊ะ {table}</span>}
                    <Badge variant={paymentVariant[order.payment_status as PaymentStatus]}>
                      {order.payment_status === 'paid' ? 'ชำระแล้ว' : 'ค้างชำระ'}
                    </Badge>
                    <Badge variant={orderStatusVariant[order.order_status as OrderStatus]}>
                      {orderStatusLabel[order.order_status as OrderStatus]}
                    </Badge>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {{ dine_in: 'ทานที่ร้าน', takeaway: 'กลับบ้าน', delivery: 'Delivery' }[order.order_type]}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-gray-400">{formatDate(order.created_at)}</span>
                    {creator && <span className="text-xs text-gray-400">โดย {creator}</span>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-amber-800">{formatCurrency(order.total_price)}</p>
                </div>
                <div className="text-gray-400 shrink-0">
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-amber-100 px-4 pb-4 pt-3">
                  <p className="text-xs font-semibold text-amber-800 mb-2 uppercase tracking-wide">รายการสั่ง</p>
                  <div className="space-y-1.5">
                    {(order.order_items || []).map((item) => {
                      const menuName = (item.menus as { name: string } | null)?.name || '-'
                      return (
                        <div key={item.id} className="flex items-start gap-3 text-sm">
                          <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-lg min-w-[2rem] text-center text-xs">
                            {item.quantity}
                          </span>
                          <div className="flex-1">
                            <span className="text-gray-800">{menuName}</span>
                            {item.note && <p className="text-xs text-gray-400">📝 {item.note}</p>}
                          </div>
                          <span className="text-amber-700 font-medium">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
