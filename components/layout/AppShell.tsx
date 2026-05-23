import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from './Sidebar'
import type { UserRole } from '@/types'

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen">
      <Sidebar role={(profile?.role as UserRole) || 'cashier'} fullName={profile?.full_name || ''} />
      <main className="flex-1 overflow-auto bg-[#fdf8f6]">
        {children}
      </main>
    </div>
  )
}
