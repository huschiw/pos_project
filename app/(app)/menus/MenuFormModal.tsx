'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Upload } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { Menu, Category } from '@/types'
import Image from 'next/image'

interface Props {
  menu: Menu | null
  categories: Category[]
  onClose: () => void
  onSaved: (menu: Menu) => void
}

export default function MenuFormModal({ menu, categories, onClose, onSaved }: Props) {
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(menu?.image_url || null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [form, setForm] = useState({
    name: menu?.name || '',
    price: menu?.price?.toString() || '',
    category_id: menu?.category_id || '',
    description: menu?.description || '',
    status: menu?.status || 'available',
  })

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.price) return
    setLoading(true)

    let image_url = menu?.image_url || null

    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(path, imageFile, { upsert: true })
      if (!uploadError) {
        const { data } = supabase.storage.from('menu-images').getPublicUrl(path)
        image_url = data.publicUrl
      }
    }

    const payload = {
      name: form.name,
      price: parseFloat(form.price),
      category_id: form.category_id || null,
      description: form.description || null,
      status: form.status,
      image_url,
    }

    if (menu) {
      const { data, error } = await supabase
        .from('menus')
        .update(payload)
        .eq('id', menu.id)
        .select('*, categories(id, name)')
        .single()
      if (!error && data) onSaved(data as Menu)
    } else {
      const { data, error } = await supabase
        .from('menus')
        .insert(payload)
        .select('*, categories(id, name)')
        .single()
      if (!error && data) onSaved(data as Menu)
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-amber-100">
          <h2 className="text-lg font-bold text-amber-900">{menu ? 'แก้ไขเมนู' : 'เพิ่มเมนู'}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-amber-50 rounded-lg transition-all">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div
            className="relative h-40 border-2 border-dashed border-amber-200 rounded-xl flex items-center justify-center cursor-pointer hover:bg-amber-50 transition-all overflow-hidden"
            onClick={() => fileRef.current?.click()}
          >
            {imagePreview ? (
              <Image src={imagePreview} alt="preview" fill className="object-cover rounded-xl" unoptimized />
            ) : (
              <div className="flex flex-col items-center text-amber-400">
                <Upload size={28} />
                <p className="text-sm mt-1">คลิกเพื่ออัปโหลดรูป</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </div>

          <Input
            label="ชื่อเมนู *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="เช่น กาแฟลาเต้"
            required
          />

          <Input
            label="ราคา (บาท) *"
            type="number"
            min="0"
            step="0.5"
            value={form.price}
            onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="เช่น 65"
            required
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-amber-900">หมวดหมู่</label>
            <select
              className="px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
            >
              <option value="">ไม่ระบุ</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-amber-900">รายละเอียด</label>
            <textarea
              className="px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="รายละเอียดเมนู..."
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-amber-900">สถานะ</label>
            <select
              className="px-3 py-2.5 rounded-xl border border-amber-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as 'available' | 'unavailable' }))}
            >
              <option value="available">มีขาย</option>
              <option value="unavailable">หมด / ปิดขาย</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>ยกเลิก</Button>
            <Button type="submit" className="flex-1" loading={loading}>บันทึก</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
