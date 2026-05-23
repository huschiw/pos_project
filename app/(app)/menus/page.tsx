import { createClient } from '@/lib/supabase/server'
import MenusClient from './MenusClient'

export default async function MenusPage() {
  const supabase = await createClient()

  const [{ data: menus }, { data: categories }] = await Promise.all([
    supabase
      .from('menus')
      .select('*, categories(id, name)')
      .order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('name'),
  ])

  return <MenusClient initialMenus={menus || []} categories={categories || []} />
}
