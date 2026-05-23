import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ShoppingBag, TrendingUp, Table2, Star } from 'lucide-react'
import DashboardCharts from './DashboardCharts'

export default async function DashboardPage() {
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayISO = today.toISOString()

  const [{ data: todayOrders }, { data: tables }, { data: topMenus }] = await Promise.all([
    supabase
      .from('orders')
      .select('total_price, payment_status, created_at')
      .gte('created_at', todayISO),
    supabase.from('restaurant_tables').select('status'),
    supabase
      .from('order_items')
      .select('quantity, menus(name)')
      .order('quantity', { ascending: false })
      .limit(5),
  ])

  const todaySales = todayOrders?.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.total_price), 0) ?? 0
  const orderCount = todayOrders?.length ?? 0
  const occupiedTables = tables?.filter((t) => t.status === 'occupied').length ?? 0
  const totalTables = tables?.length ?? 0

  const menuSales: Record<string, number> = {}
  topMenus?.forEach((item) => {
    const menuData = Array.isArray(item.menus) ? item.menus[0] : item.menus
    const name = (menuData as { name: string } | null)?.name || 'ไม่ระบุ'
    menuSales[name] = (menuSales[name] || 0) + item.quantity
  })
  const topMenuList = Object.entries(menuSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const { data: weeklyOrders } = await supabase
    .from('orders')
    .select('total_price, created_at, payment_status')
    .gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())
    .eq('payment_status', 'paid')

  const dailyMap: Record<string, number> = {}
  weeklyOrders?.forEach((o) => {
    const day = new Date(o.created_at).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' })
    dailyMap[day] = (dailyMap[day] || 0) + Number(o.total_price)
  })
  const chartData = Object.entries(dailyMap).map(([name, total]) => ({ name, total }))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-amber-900">Dashboard</h1>
        <p className="text-amber-600 text-sm mt-1">ภาพรวมร้านวันนี้</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="ยอดขายวันนี้"
          value={formatCurrency(todaySales)}
          icon={TrendingUp}
          color="bg-green-500"
        />
        <StatCard
          title="จำนวนออเดอร์"
          value={`${orderCount} รายการ`}
          icon={ShoppingBag}
          color="bg-blue-500"
        />
        <StatCard
          title="โต๊ะที่ใช้งาน"
          value={`${occupiedTables} / ${totalTables} โต๊ะ`}
          icon={Table2}
          color="bg-amber-500"
        />
        <StatCard
          title="เมนูขายดีอันดับ 1"
          value={topMenuList[0]?.[0] || '-'}
          icon={Star}
          color="bg-purple-500"
        />
      </div>

      <DashboardCharts chartData={chartData} topMenuList={topMenuList} />
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  icon: React.ElementType
  color: string
}) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className={`${color} p-3 rounded-xl text-white shrink-0`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">{title}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </Card>
  )
}
