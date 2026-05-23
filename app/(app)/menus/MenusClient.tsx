'use client'
import { useState } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, Search, ImageOff } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils'
import type { Menu, Category } from '@/types'
import MenuFormModal from './MenuFormModal'

interface Props {
  initialMenus: Menu[]
  categories: Category[]
}

export default function MenusClient({ initialMenus, categories }: Props) {
  const supabase = createClient()
  const [menus, setMenus] = useState<Menu[]>(initialMenus)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editMenu, setEditMenu] = useState<Menu | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const filtered = menus.filter((m) => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter ? m.category_id === categoryFilter : true
    return matchSearch && matchCat
  })

  async function handleDelete(menu: Menu) {
    if (!confirm(`ลบเมนู "${menu.name}" ?`)) return
    setDeleting(menu.id)
    if (menu.image_url) {
      const path = menu.image_url.split('/menu-images/')[1]
      if (path) await supabase.storage.from('menu-images').remove([path])
    }
    await supabase.from('menus').delete().eq('id', menu.id)
    setMenus((prev) => prev.filter((m) => m.id !== menu.id))
    setDeleting(null)
  }

  async function toggleStatus(menu: Menu) {
    const newStatus = menu.status === 'available' ? 'unavailable' : 'available'
    await supabase.from('menus').update({ status: newStatus }).eq('id', menu.id)
    setMenus((prev) => prev.map((m) => m.id === menu.id ? { ...m, status: newStatus } : m))
  }

  function onSaved(menu: Menu) {
    setMenus((prev) => {
      const exists = prev.find((m) => m.id === menu.id)
      if (exists) return prev.map((m) => m.id === menu.id ? menu : m)
      return [menu, ...prev]
    })
    setModalOpen(false)
    setEditMenu(null)
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">จัดการเมนู</h1>
          <p className="text-amber-600 text-sm mt-1">{menus.length} รายการ</p>
        </div>
        <Button onClick={() => { setEditMenu(null); setModalOpen(true) }}>
          <Plus size={16} /> เพิ่มเมนู
        </Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-9 pr-4 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 w-64"
            placeholder="ค้นหาเมนู..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">ทุกหมวดหมู่</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filtered.map((menu) => (
          <Card key={menu.id} className="flex flex-col p-0 overflow-hidden">
            <div className="relative h-36 bg-amber-50">
              {menu.image_url ? (
                <Image src={menu.image_url} alt={menu.name} fill className="object-cover" unoptimized />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageOff size={32} className="text-amber-200" />
                </div>
              )}
              <div className="absolute top-2 right-2">
                <button
                  onClick={() => toggleStatus(menu)}
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold transition-all ${menu.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                >
                  {menu.status === 'available' ? 'มีขาย' : 'หมด'}
                </button>
              </div>
            </div>
            <div className="p-3 flex flex-col flex-1">
              <p className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2">{menu.name}</p>
              <p className="text-amber-600 font-bold mt-1">{formatCurrency(menu.price)}</p>
              {menu.categories && (
                <Badge variant="secondary" className="mt-1.5 w-fit text-xs">{(menu.categories as Category).name}</Badge>
              )}
              <div className="flex gap-2 mt-auto pt-3">
                <button
                  onClick={() => { setEditMenu(menu); setModalOpen(true) }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-medium transition-all"
                >
                  <Pencil size={12} /> แก้ไข
                </button>
                <button
                  onClick={() => handleDelete(menu)}
                  disabled={deleting === menu.id}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium transition-all disabled:opacity-50"
                >
                  <Trash2 size={12} /> ลบ
                </button>
              </div>
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-400">
            ไม่พบเมนูที่ค้นหา
          </div>
        )}
      </div>

      {modalOpen && (
        <MenuFormModal
          menu={editMenu}
          categories={categories}
          onClose={() => { setModalOpen(false); setEditMenu(null) }}
          onSaved={onSaved}
        />
      )}
    </div>
  )
}
