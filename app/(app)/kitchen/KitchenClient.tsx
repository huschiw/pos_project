'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ChefHat, Clock, CheckCircle2, Flame } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import type { Order, OrderStatus } from '@/types'
import Badge from '@/components/ui/Badge'

interface Props {
  initialOrders: Order[]
}

const statusConfig: Record<OrderStatus, { label: string; color: string; next: OrderStatus | null }> = {
  pending: { label: 'รอทำ', color: 'warning', next: 'cooking' },
  cooking: { label: 'กำลังทำ', color: 'info', next: 'done' },
  done: { label: 'เสร็จแล้ว', color: 'success', next: null },
}

export default function KitchenClient({ initialOrders }: Props) {
  const supabase = createClient()
  const [orders, setOrders] = useState<Order[]>(initialOrders)

  useEffect(() => {
    const channel = supabase
      .channel('kitchen-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        async () => {
          const { data } = await supabase
            .from('orders')
            .select('*, restaurant_tables(*), order_items(*, menus(name, image_url))')
            .in('order_status', ['pending', 'cooking'])
            .eq('payment_status', 'unpaid')
            .order('created_at', { ascending: true })
          if (data) setOrders(data as Order[])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase])

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    await supabase.from('orders').update({ order_status: status }).eq('id', orderId)
    if (status === 'done') {
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
    } else {
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, order_status: status } : o))
    }
  }

  const pending = orders.filter((o) => o.order_status === 'pending')
  const cooking = orders.filter((o) => o.order_status === 'cooking')

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-amber-500 p-2.5 rounded-xl text-white">
          <ChefHat size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Kitchen Display</h1>
          <p className="text-amber-600 text-sm">อัปเดต Realtime</p>
        </div>
        <div className="ml-auto flex gap-3 text-sm">
          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-semibold">
            รอทำ: {pending.length}
          </span>
          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
            กำลังทำ: {cooking.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section
          title="รอทำ"
          orders={pending}
          icon={<Clock size={16} />}
          color="yellow"
          onAction={updateOrderStatus}
        />
        <Section
          title="กำลังทำ"
          orders={cooking}
          icon={<Flame size={16} />}
          color="blue"
          onAction={updateOrderStatus}
        />
      </div>
    </div>
  )
}

function Section({
  title, orders, icon, color, onAction,
}: {
  title: string
  orders: Order[]
  icon: React.ReactNode
  color: 'yellow' | 'blue'
  onAction: (id: string, status: OrderStatus) => void
}) {
  const bg = color === 'yellow' ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-200'
  const titleColor = color === 'yellow' ? 'text-yellow-800' : 'text-blue-800'

  return (
    <div className={`rounded-2xl border p-4 space-y-3 ${bg}`}>
      <div className={`flex items-center gap-2 font-bold ${titleColor}`}>
        {icon}
        {title}
        <span className="ml-auto text-sm font-semibold">{orders.length} รายการ</span>
      </div>

      {orders.length === 0 && (
        <div className="text-center py-10 text-gray-400 text-sm">ไม่มีออเดอร์</div>
      )}

      <div className="space-y-3">
        {orders.map((order) => {
          const cfg = statusConfig[order.order_status as OrderStatus]
          const tableLabel = (order.restaurant_tables as { table_number: string } | null)?.table_number
          return (
            <div key={order.id} className="bg-white rounded-xl p-4 shadow-sm border border-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-amber-900">
                    {tableLabel ? `โต๊ะ ${tableLabel}` : { dine_in: 'ทานที่ร้าน', takeaway: 'กลับบ้าน', delivery: 'Delivery' }[order.order_type]}
                  </span>
                  <Badge variant={cfg.color as 'warning' | 'info' | 'success'}>{cfg.label}</Badge>
                </div>
                <span className="text-xs text-gray-400">{formatDate(order.created_at)}</span>
              </div>

              <div className="space-y-1.5 mb-3">
                {(order.order_items || []).map((item) => {
                  const menuName = (item.menus as { name: string } | null)?.name || '-'
                  return (
                    <div key={item.id} className="flex items-start gap-2 text-sm">
                      <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-lg min-w-[2rem] text-center">{item.quantity}</span>
                      <div>
                        <span className="font-medium text-gray-800">{menuName}</span>
                        {item.note && <p className="text-xs text-gray-400">📝 {item.note}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>

              {cfg.next && (
                <button
                  onClick={() => onAction(order.id, cfg.next!)}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                    cfg.next === 'cooking'
                      ? 'bg-blue-500 hover:bg-blue-600 text-white'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  {cfg.next === 'cooking' ? <><Flame size={14} /> เริ่มทำ</> : <><CheckCircle2 size={14} /> เสร็จแล้ว</>}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
