import { createClient } from '@/lib/supabase/server'
import ReportsClient from './ReportsClient'

export default async function ReportsPage() {
  const supabase = await createClient()

  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString()

  const [{ data: orders }, { data: topItems }] = await Promise.all([
    supabase
      .from('orders')
      .select('total_price, payment_status, created_at, order_type')
      .eq('payment_status', 'paid')
      .gte('created_at', thirtyDaysAgo)
      .order('created_at', { ascending: true }),
    supabase
      .from('order_items')
      .select('quantity, price, menus(name), orders!inner(payment_status)')
      .eq('orders.payment_status', 'paid')
      .gte('created_at', thirtyDaysAgo),
  ])

  return <ReportsClient orders={orders || []} topItems={(topItems || []) as never} />
}
