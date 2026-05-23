'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import type { RestaurantTable, TableStatus } from '@/types'

interface Props {
  initialTables: RestaurantTable[]
}

const statusLabel: Record<TableStatus, string> = {
  available: 'ว่าง',
  occupied: 'มีลูกค้า',
  waiting_payment: 'รอชำระ',
}

const statusVariant: Record<TableStatus, 'success' | 'danger' | 'warning'> = {
  available: 'success',
  occupied: 'danger',
  waiting_payment: 'warning',
}

export default function TablesClient({ initialTables }: Props) {
  const supabase = createClient()
  const [tables, setTables] = useState<RestaurantTable[]>(initialTables)
  const [newTableNumber, setNewTableNumber] = useState('')
  const [adding, setAdding] = useState(false)

  async function addTable() {
    if (!newTableNumber.trim()) return
    setAdding(true)
    const { data, error } = await supabase
      .from('restaurant_tables')
      .insert({ table_number: newTableNumber.trim() })
      .select()
      .single()
    if (!error && data) {
      setTables((prev) => [...prev, data as RestaurantTable])
      setNewTableNumber('')
    }
    setAdding(false)
  }

  async function deleteTable(id: string) {
    if (!confirm('ลบโต๊ะนี้?')) return
    await supabase.from('restaurant_tables').delete().eq('id', id)
    setTables((prev) => prev.filter((t) => t.id !== id))
  }

  async function updateStatus(id: string, status: TableStatus) {
    await supabase.from('restaurant_tables').update({ status }).eq('id', id)
    setTables((prev) => prev.map((t) => t.id === id ? { ...t, status } : t))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">จัดการโต๊ะ</h1>
          <p className="text-amber-600 text-sm mt-1">{tables.length} โต๊ะ</p>
        </div>
        <div className="flex gap-2">
          <input
            className="px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 w-36"
            placeholder="เลขโต๊ะ เช่น T11"
            value={newTableNumber}
            onChange={(e) => setNewTableNumber(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTable()}
          />
          <Button onClick={addTable} loading={adding}>
            <Plus size={16} /> เพิ่มโต๊ะ
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {tables.map((table) => (
          <Card key={table.id} className="flex flex-col items-center gap-3 p-5 text-center">
            <p className="text-2xl font-black text-amber-900">{table.table_number}</p>
            <Badge variant={statusVariant[table.status as TableStatus]}>
              {statusLabel[table.status as TableStatus]}
            </Badge>
            <select
              className="w-full px-2 py-1.5 text-xs rounded-lg border border-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
              value={table.status}
              onChange={(e) => updateStatus(table.id, e.target.value as TableStatus)}
            >
              <option value="available">ว่าง</option>
              <option value="occupied">มีลูกค้า</option>
              <option value="waiting_payment">รอชำระ</option>
            </select>
            <button
              onClick={() => deleteTable(table.id)}
              className="text-red-400 hover:text-red-600 transition-all"
            >
              <Trash2 size={15} />
            </button>
          </Card>
        ))}
      </div>
    </div>
  )
}
