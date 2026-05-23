'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Banknote, QrCode, CreditCard, ArrowRightLeft } from 'lucide-react'
import Button from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import type { CartItem, OrderType, PaymentMethod } from '@/types'

interface Props {
  items: CartItem[]
  total: number
  orderType: OrderType
  tableId: string | null
  tableName: string | null
  onClose: () => void
  onSuccess: () => void
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: React.ElementType }[] = [
  { value: 'cash', label: 'เงินสด', icon: Banknote },
  { value: 'qr_promptpay', label: 'QR PromptPay', icon: QrCode },
  { value: 'transfer', label: 'โอนเงิน', icon: ArrowRightLeft },
  { value: 'credit_card', label: 'บัตรเครดิต', icon: CreditCard },
]

export default function PaymentModal({ items, total, orderType, tableId, tableName, onClose, onSuccess }: Props) {
  const supabase = createClient()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [cashReceived, setCashReceived] = useState('')
  const [loading, setLoading] = useState(false)

  const change = paymentMethod === 'cash' && cashReceived
    ? Math.max(0, parseFloat(cashReceived) - total)
    : 0

  const VAT = total * 0.07

  async function handlePay() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()

    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        table_id: tableId || null,
        total_price: total,
        payment_status: 'paid',
        order_status: 'pending',
        order_type: orderType,
        created_by: user?.id || null,
      })
      .select()
      .single()

    if (error || !order) { setLoading(false); return }

    const orderItems = items.map((i) => ({
      order_id: order.id,
      menu_id: i.menu.id,
      quantity: i.quantity,
      note: i.note || null,
      price: i.menu.price,
      order_status: 'pending',
    }))

    await supabase.from('order_items').insert(orderItems)

    await supabase.from('payments').insert({
      order_id: order.id,
      payment_method: paymentMethod,
      amount: total,
    })

    if (tableId) {
      await supabase
        .from('restaurant_tables')
        .update({ status: 'available' })
        .eq('id', tableId)
    }

    setLoading(false)
    onSuccess()
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-amber-100">
          <h2 className="text-lg font-bold text-amber-900">ชำระเงิน</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-amber-50 rounded-lg">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-amber-50 rounded-xl p-4 space-y-2">
            <p className="text-sm font-semibold text-amber-900 mb-3">สรุปรายการ</p>
            {items.map((item) => (
              <div key={item.menu.id} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.menu.name} × {item.quantity}</span>
                <span className="font-medium">{formatCurrency(item.menu.price * item.quantity)}</span>
              </div>
            ))}
            {tableName && <p className="text-xs text-amber-600 pt-1">โต๊ะ: {tableName}</p>}
            <div className="border-t border-amber-200 pt-2 mt-2 space-y-1">
              <div className="flex justify-between text-sm text-gray-500">
                <span>ราคาก่อน VAT</span>
                <span>{formatCurrency(total - VAT)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>VAT 7%</span>
                <span>{formatCurrency(VAT)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-amber-900 pt-1">
                <span>รวมทั้งหมด</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-amber-900 mb-2">ช่องทางชำระเงิน</p>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setPaymentMethod(value)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${paymentMethod === value ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-gray-200 hover:border-amber-200 text-gray-600'}`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-amber-900">รับเงินมา (บาท)</label>
              <input
                type="number"
                className="w-full px-3 py-2.5 rounded-xl border border-amber-200 text-base focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="0"
                value={cashReceived}
                onChange={(e) => setCashReceived(e.target.value)}
              />
              {cashReceived && (
                <div className="flex justify-between bg-green-50 rounded-xl px-4 py-3">
                  <span className="text-sm font-medium text-green-800">เงินทอน</span>
                  <span className="text-lg font-bold text-green-700">{formatCurrency(change)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <Button variant="outline" className="flex-1" onClick={onClose}>ยกเลิก</Button>
            <Button
              className="flex-1"
              size="lg"
              onClick={handlePay}
              loading={loading}
              disabled={paymentMethod === 'cash' && cashReceived !== '' && parseFloat(cashReceived) < total}
            >
              ยืนยันชำระ
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
