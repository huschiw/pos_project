import { createClient } from '@/lib/supabase/server'
import POSClient from './POSClient'

export default async function POSPage() {
  const supabase = await createClient()

  const [{ data: menus }, { data: categories }, { data: tables }] = await Promise.all([
    supabase
      .from('menus')
      .select('*, categories(id, name)')
      .eq('status', 'available')
      .order('name'),
    supabase.from('categories').select('*').order('name'),
    supabase
      .from('restaurant_tables')
      .select('*')
      .order('table_number'),
  ])

  return <POSClient menus={menus || []} categories={categories || []} tables={tables || []} />
}
