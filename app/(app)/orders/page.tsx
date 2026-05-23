import { createClient } from '@/lib/supabase/server'
import OrdersClient from './OrdersClient'

export default async function OrdersPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('*, restaurant_tables(table_number), order_items(*, menus(name)), profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(100)

  return <OrdersClient initialOrders={orders || []} />
}
