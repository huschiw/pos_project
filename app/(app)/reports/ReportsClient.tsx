'use client'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils'
import * as XLSX from 'xlsx'

interface OrderRow {
  total_price: number
  payment_status: string
  created_at: string
  order_type: string
}

interface ItemRow {
  quantity: number
  price: number
  menus: { name: string } | null
}

interface Props {
  orders: OrderRow[]
  topItems: ItemRow[]
}

const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444']

export default function ReportsClient({ orders, topItems }: Props) {
  const totalRevenue = orders.reduce((s, o) => s + Number(o.total_price), 0)
  const totalOrders = orders.length
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0

  const dailyMap: Record<string, number> = {}
  orders.forEach((o) => {
    const day = new Date(o.created_at).toLocaleDateString('th-TH', { month: 'short', day: 'numeric' })
    dailyMap[day] = (dailyMap[day] || 0) + Number(o.total_price)
  })
  const dailyData = Object.entries(dailyMap).map(([name, total]) => ({ name, total }))

  const typeMap: Record<string, number> = {}
  orders.forEach((o) => {
    const label = { dine_in: 'ทานที่ร้าน', takeaway: 'กลับบ้าน', delivery: 'Delivery' }[o.order_type] || o.order_type
    typeMap[label] = (typeMap[label] || 0) + 1
  })
  const pieData = Object.entries(typeMap).map(([name, value]) => ({ name, value }))

  const menuSales: Record<string, { qty: number; revenue: number }> = {}
  topItems.forEach((item) => {
    const name = (item.menus as { name: string } | null)?.name || 'ไม่ระบุ'
    if (!menuSales[name]) menuSales[name] = { qty: 0, revenue: 0 }
    menuSales[name].qty += item.quantity
    menuSales[name].revenue += item.quantity * item.price
  })
  const topMenuData = Object.entries(menuSales)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 10)
    .map(([name, { qty, revenue }]) => ({ name, qty, revenue }))

  function exportExcel() {
    const wb = XLSX.utils.book_new()
    const wsData = orders.map((o) => ({
      วันที่: new Date(o.created_at).toLocaleString('th-TH'),
      ยอดขาย: o.total_price,
      ประเภท: o.order_type,
    }))
    const ws = XLSX.utils.json_to_sheet(wsData)
    XLSX.utils.book_append_sheet(wb, ws, 'ยอดขาย')
    XLSX.writeFile(wb, 'sales-report.xlsx')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">รายงานยอดขาย</h1>
          <p className="text-amber-600 text-sm mt-1">30 วันย้อนหลัง</p>
        </div>
        <button
          onClick={exportExcel}
          className="px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold transition-all shadow-sm"
        >
          Export Excel
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="text-center py-5">
          <p className="text-xs text-gray-500 mb-1">รายได้รวม</p>
          <p className="text-2xl font-black text-amber-900">{formatCurrency(totalRevenue)}</p>
        </Card>
        <Card className="text-center py-5">
          <p className="text-xs text-gray-500 mb-1">จำนวนออเดอร์</p>
          <p className="text-2xl font-black text-amber-900">{totalOrders}</p>
        </Card>
        <Card className="text-center py-5">
          <p className="text-xs text-gray-500 mb-1">ค่าเฉลี่ยต่อออเดอร์</p>
          <p className="text-2xl font-black text-amber-900">{formatCurrency(avgOrder)}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>ยอดขายรายวัน</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#fde68a" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `฿${v}`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area type="monotone" dataKey="total" stroke="#f59e0b" fill="url(#colorTotal)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>ประเภทออเดอร์</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>เมนูขายดี Top 10</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topMenuData} layout="vertical" margin={{ left: 20, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fde68a" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} />
              <Tooltip formatter={(v) => [`${v} ชิ้น`, 'จำนวน']} />
              <Bar dataKey="qty" fill="#f59e0b" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
