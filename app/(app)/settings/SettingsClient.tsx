'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { Plus, Trash2, UserCog } from 'lucide-react'
import type { Profile, Category, UserRole } from '@/types'

interface Props {
  profile: Profile | null
  staffList: Profile[]
  categories: Category[]
}

const roleLabel: Record<UserRole, string> = {
  admin: 'ผู้ดูแล',
  cashier: 'แคชเชียร์',
  kitchen: 'ครัว',
}
const roleVariant: Record<UserRole, 'danger' | 'success' | 'info'> = {
  admin: 'danger',
  cashier: 'success',
  kitchen: 'info',
}

export default function SettingsClient({ profile, staffList: initialStaff, categories: initialCats }: Props) {
  const supabase = createClient()

  const [staff, setStaff] = useState<Profile[]>(initialStaff)
  const [categories, setCategories] = useState<Category[]>(initialCats)
  const [newCatName, setNewCatName] = useState('')
  const [addingCat, setAddingCat] = useState(false)
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')

  async function saveProfile() {
    setSavingProfile(true)
    await supabase.from('profiles').update({ full_name: fullName }).eq('id', profile!.id)
    setSavingProfile(false)
    setProfileMsg('บันทึกแล้ว!')
    setTimeout(() => setProfileMsg(''), 2000)
  }

  async function addCategory() {
    if (!newCatName.trim()) return
    setAddingCat(true)
    const { data, error } = await supabase
      .from('categories')
      .insert({ name: newCatName.trim() })
      .select()
      .single()
    if (!error && data) {
      setCategories((prev) => [...prev, data as Category])
      setNewCatName('')
    }
    setAddingCat(false)
  }

  async function deleteCategory(id: string) {
    if (!confirm('ลบหมวดหมู่นี้?')) return
    await supabase.from('categories').delete().eq('id', id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  async function changeRole(userId: string, role: UserRole) {
    await supabase.from('profiles').update({ role }).eq('id', userId)
    setStaff((prev) => prev.map((s) => s.id === userId ? { ...s, role } : s))
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-amber-900">ตั้งค่า</h1>
        <p className="text-amber-600 text-sm mt-1">จัดการโปรไฟล์ หมวดหมู่ และพนักงาน</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader><CardTitle>โปรไฟล์ของฉัน</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="ชื่อ-นามสกุล"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-amber-900">อีเมล</label>
              <input
                className="px-3 py-2.5 rounded-xl border border-amber-100 bg-gray-50 text-gray-500 text-base cursor-not-allowed"
                value={profile?.email || ''}
                disabled
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={saveProfile} loading={savingProfile} size="sm">บันทึก</Button>
            {profileMsg && <span className="text-sm text-green-600">{profileMsg}</span>}
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader><CardTitle>หมวดหมู่เมนู</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <input
              className="flex-1 px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder="ชื่อหมวดหมู่ใหม่..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCategory()}
            />
            <Button onClick={addCategory} loading={addingCat} size="sm">
              <Plus size={14} /> เพิ่ม
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                <span className="text-sm text-amber-800 font-medium">{cat.name}</span>
                <button onClick={() => deleteCategory(cat.id)} className="text-red-400 hover:text-red-600 transition-all">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Staff */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCog size={18} /> จัดการพนักงาน
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {staff.map((s) => (
              <div key={s.id} className="flex items-center gap-3 py-3 px-4 rounded-xl bg-amber-50 border border-amber-100">
                <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {s.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm">{s.full_name || '(ไม่มีชื่อ)'}</p>
                  <p className="text-xs text-gray-500">{s.email}</p>
                </div>
                <Badge variant={roleVariant[s.role as UserRole]}>{roleLabel[s.role as UserRole]}</Badge>
                {s.id !== profile?.id && (
                  <select
                    className="px-2 py-1.5 text-xs rounded-lg border border-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    value={s.role}
                    onChange={(e) => changeRole(s.id, e.target.value as UserRole)}
                  >
                    <option value="admin">ผู้ดูแล</option>
                    <option value="cashier">แคชเชียร์</option>
                    <option value="kitchen">ครัว</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
