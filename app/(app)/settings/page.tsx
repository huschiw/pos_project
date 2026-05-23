import { createClient } from '@/lib/supabase/server'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: staffList }, { data: categories }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('profiles').select('*').order('full_name'),
    supabase.from('categories').select('*').order('name'),
  ])

  return (
    <SettingsClient
      profile={profile}
      staffList={staffList || []}
      categories={categories || []}
    />
  )
}
