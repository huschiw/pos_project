import { createClient } from '@/lib/supabase/server'
import KitchenClient from './KitchenClient'

export default async function KitchenPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('*, restaurant_tables(*), order_items(*, menus(name, image_url))')
    .in('order_status', ['pending', 'cooking'])
    .eq('payment_status', 'unpaid')
    .order('created_at', { ascending: true })

  return <KitchenClient initialOrders={orders || []} />
}
