export type UserRole = 'admin' | 'cashier' | 'kitchen'

export type TableStatus = 'available' | 'occupied' | 'waiting_payment'

export type OrderType = 'dine_in' | 'takeaway' | 'delivery'

export type OrderStatus = 'pending' | 'cooking' | 'done'

export type PaymentStatus = 'unpaid' | 'paid'

export type PaymentMethod = 'cash' | 'qr_promptpay' | 'transfer' | 'credit_card'

export type MenuStatus = 'available' | 'unavailable'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  created_at: string
}

export interface Category {
  id: string
  name: string
  created_at: string
}

export interface Menu {
  id: string
  name: string
  price: number
  image_url: string | null
  category_id: string | null
  description: string | null
  status: MenuStatus
  created_at: string
  categories?: Category
}

export interface RestaurantTable {
  id: string
  table_number: string
  status: TableStatus
  created_at: string
}

export interface Order {
  id: string
  table_id: string | null
  total_price: number
  payment_status: PaymentStatus
  order_type: OrderType
  order_status: OrderStatus
  created_by: string | null
  created_at: string
  restaurant_tables?: RestaurantTable
  order_items?: OrderItem[]
  payments?: Payment[]
  profiles?: Profile
}

export interface OrderItem {
  id: string
  order_id: string
  menu_id: string
  quantity: number
  note: string | null
  price: number
  order_status: OrderStatus
  created_at: string
  menus?: Menu
}

export interface Payment {
  id: string
  order_id: string
  payment_method: PaymentMethod
  amount: number
  paid_at: string
}

export interface CartItem {
  menu: Menu
  quantity: number
  note: string
}
