'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, ShoppingCart, UtensilsCrossed, Table2,
  ChefHat, ClipboardList, BarChart3, Settings, LogOut, Coffee
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  roles: UserRole[]
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'cashier'] },
  { href: '/pos', label: 'รับออเดอร์', icon: ShoppingCart, roles: ['admin', 'cashier'] },
  { href: '/tables', label: 'จัดการโต๊ะ', icon: Table2, roles: ['admin', 'cashier'] },
  { href: '/kitchen', label: 'ครัว', icon: ChefHat, roles: ['admin', 'kitchen', 'cashier'] },
  { href: '/orders', label: 'ออเดอร์', icon: ClipboardList, roles: ['admin', 'cashier'] },
  { href: '/menus', label: 'เมนู', icon: UtensilsCrossed, roles: ['admin'] },
  { href: '/reports', label: 'รายงาน', icon: BarChart3, roles: ['admin'] },
  { href: '/settings', label: 'ตั้งค่า', icon: Settings, roles: ['admin'] },
]

interface SidebarProps {
  role: UserRole
  fullName: string
}

export default function Sidebar({ role, fullName }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const visibleItems = navItems.filter((item) => item.roles.includes(role))

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-amber-900 text-white">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-amber-800">
        <div className="bg-amber-500 p-2 rounded-xl">
          <Coffee size={22} />
        </div>
        <div>
          <p className="font-bold text-lg leading-tight">CafePOS</p>
          <p className="text-amber-300 text-xs">ระบบจัดการร้าน</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                active
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'text-amber-200 hover:bg-amber-800 hover:text-white'
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-amber-800">
        <div className="flex items-center gap-3 px-2 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-sm font-bold">
            {fullName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{fullName}</p>
            <p className="text-xs text-amber-300 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-amber-200 hover:bg-amber-800 hover:text-white transition-all"
        >
          <LogOut size={16} />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  )
}
