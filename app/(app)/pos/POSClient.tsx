'use client'
import { useState } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/stores/cartStore'
import { Minus, Plus, Trash2, ShoppingCart, ImageOff, CheckCircle } from 'lucide-react'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { formatCurrency } from '@/lib/utils'
import type { Menu, Category, RestaurantTable, OrderType } from '@/types'
import PaymentModal from './PaymentModal'

interface Props {
  menus: Menu[]
  categories: Category[]
  tables: RestaurantTable[]
}

export default function POSClient({ menus, categories, tables }: Props) {
  const supabase = createClient()
  const { items, addItem, removeItem, updateQuantity, updateNote, setOrderType, setTable, clearCart, total, orderType, tableId, tableName } = useCartStore()
  const [categoryFilter, setCategoryFilter] = useState('')
  const [noteMenuId, setNoteMenuId] = useState<string | null>(null)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const filtered = menus.filter((m) =>
    categoryFilter ? m.category_id === categoryFilter : true
  )

  async function submitOrder() {
    if (items.length === 0) return
    setSubmitting(true)
    const { data: { user } } = await supabase.auth.getUser()

    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        table_id: tableId || null,
        total_price: total(),
        payment_status: 'unpaid',
        order_status: 'pending',
        order_type: orderType,
        created_by: user?.id || null,
      })
      .select()
      .single()

    if (error || !order) { setSubmitting(false); return }

    const orderItems = items.map((i) => ({
      order_id: order.id,
      menu_id: i.menu.id,
      quantity: i.quantity,
      note: i.note || null,
      price: i.menu.price,
      order_status: 'pending',
    }))

    await supabase.from('order_items').insert(orderItems)

    if (tableId) {
      await supabase
        .from('restaurant_tables')
        .update({ status: 'occupied' })
        .eq('id', tableId)
    }

    clearCart()
    setSubmitting(false)
    setOrderSuccess(true)
    setTimeout(() => setOrderSuccess(false), 3000)
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-amber-100 bg-white">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex gap-2">
              {(['dine_in', 'takeaway', 'delivery'] as OrderType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${orderType === t ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
                >
                  {{ dine_in: 'ทานที่ร้าน', takeaway: 'กลับบ้าน', delivery: 'Delivery' }[t]}
                </button>
              ))}
            </div>
            {orderType === 'dine_in' && (
              <select
                className="px-3 py-1.5 rounded-lg border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                value={tableId || ''}
                onChange={(e) => {
                  const t = tables.find((t) => t.id === e.target.value)
                  if (t) setTable(t.id, t.table_number)
                  else setTable('', '')
                }}
              >
                <option value="">เลือกโต๊ะ</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id} disabled={t.status === 'occupied'}>
                    โต๊ะ {t.table_number} {t.status === 'occupied' ? '(มีลูกค้า)' : ''}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            <button
              onClick={() => setCategoryFilter('')}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${!categoryFilter ? 'bg-amber-800 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
            >
              ทั้งหมด
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoryFilter(c.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${categoryFilter === c.id ? 'bg-amber-800 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map((menu) => {
              const inCart = items.find((i) => i.menu.id === menu.id)
              return (
                <button
                  key={menu.id}
                  onClick={() => addItem(menu)}
                  className={`relative flex flex-col rounded-2xl overflow-hidden border-2 transition-all text-left shadow-sm hover:shadow-md active:scale-95 ${inCart ? 'border-amber-500 bg-amber-50' : 'border-transparent bg-white hover:border-amber-200'}`}
                >
                  <div className="relative h-28 bg-amber-50">
                    {menu.image_url ? (
                      <Image src={menu.image_url} alt={menu.name} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageOff size={28} className="text-amber-200" />
                      </div>
                    )}
                    {inCart && (
                      <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                        {inCart.quantity}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2">{menu.name}</p>
                    <p className="text-amber-600 font-bold text-sm mt-1">{formatCurrency(menu.price)}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="w-80 bg-white border-l border-amber-100 flex flex-col shadow-xl">
        <div className="p-4 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-amber-600" />
            <h2 className="font-bold text-amber-900">รายการสั่ง</h2>
            {tableName && <Badge variant="secondary">โต๊ะ {tableName}</Badge>}
          </div>
        </div>

        {orderSuccess && (
          <div className="mx-4 mt-3 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
            <CheckCircle size={16} />
            ส่งออเดอร์แล้ว!
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3">
              <ShoppingCart size={40} />
              <p className="text-sm">ยังไม่มีรายการ</p>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {items.map((item) => (
                <div key={item.menu.id} className="bg-amber-50 rounded-xl p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 leading-tight">{item.menu.name}</p>
                      <p className="text-xs text-amber-600">{formatCurrency(item.menu.price)}</p>
                    </div>
                    <button onClick={() => removeItem(item.menu.id)} className="text-red-400 hover:text-red-600 p-1">
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(item.menu.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full bg-white border border-amber-200 flex items-center justify-center hover:bg-amber-100 transition-all"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menu.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center hover:bg-amber-600 transition-all"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-amber-800">{formatCurrency(item.menu.price * item.quantity)}</p>
                  </div>
                  {noteMenuId === item.menu.id ? (
                    <input
                      autoFocus
                      className="mt-2 w-full px-2 py-1.5 text-xs rounded-lg border border-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
                      placeholder="หมายเหตุ..."
                      value={item.note}
                      onChange={(e) => updateNote(item.menu.id, e.target.value)}
                      onBlur={() => setNoteMenuId(null)}
                    />
                  ) : (
                    <button
                      onClick={() => setNoteMenuId(item.menu.id)}
                      className="mt-1.5 text-xs text-amber-500 hover:text-amber-700"
                    >
                      {item.note ? `📝 ${item.note}` : '+ หมายเหตุ'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-amber-100 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">รวม</span>
            <span className="text-xl font-black text-amber-900">{formatCurrency(total())}</span>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={submitOrder}
            disabled={items.length === 0}
            loading={submitting}
          >
            ส่งออเดอร์
          </Button>
          <Button
            className="w-full"
            variant="secondary"
            onClick={() => setPaymentOpen(true)}
            disabled={items.length === 0}
          >
            ชำระเงิน
          </Button>
        </div>
      </div>

      {paymentOpen && (
        <PaymentModal
          items={items}
          total={total()}
          orderType={orderType}
          tableId={tableId}
          tableName={tableName}
          onClose={() => setPaymentOpen(false)}
          onSuccess={() => {
            setPaymentOpen(false)
            clearCart()
            setOrderSuccess(true)
            setTimeout(() => setOrderSuccess(false), 3000)
          }}
        />
      )}
    </div>
  )
}
