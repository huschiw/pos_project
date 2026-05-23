-- ============================================================
-- CafePOS Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- profiles
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'cashier' check (role in ('admin','cashier','kitchen')),
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Admins can view all profiles" on profiles
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'role','cashier'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- categories
-- ============================================================
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz default now()
);

alter table categories enable row level security;
create policy "All authenticated can view categories" on categories for select using (auth.role() = 'authenticated');
create policy "Admins can manage categories" on categories for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Seed categories
insert into categories (name) values
  ('เครื่องดื่ม'), ('อาหาร'), ('ของหวาน'), ('ของว่าง')
on conflict do nothing;

-- ============================================================
-- menus
-- ============================================================
create table if not exists menus (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  price numeric(10,2) not null default 0,
  image_url text,
  category_id uuid references categories(id) on delete set null,
  description text,
  status text not null default 'available' check (status in ('available','unavailable')),
  created_at timestamptz default now()
);

alter table menus enable row level security;
create policy "All authenticated can view menus" on menus for select using (auth.role() = 'authenticated');
create policy "Admins can manage menus" on menus for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- ============================================================
-- restaurant_tables
-- ============================================================
create table if not exists restaurant_tables (
  id uuid primary key default uuid_generate_v4(),
  table_number text not null unique,
  status text not null default 'available' check (status in ('available','occupied','waiting_payment')),
  created_at timestamptz default now()
);

alter table restaurant_tables enable row level security;
create policy "All authenticated can view tables" on restaurant_tables for select using (auth.role() = 'authenticated');
create policy "Cashiers and admins can manage tables" on restaurant_tables for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin','cashier'))
);

-- Seed tables
insert into restaurant_tables (table_number) values
  ('T01'),('T02'),('T03'),('T04'),('T05'),
  ('T06'),('T07'),('T08'),('T09'),('T10')
on conflict do nothing;

-- ============================================================
-- orders
-- ============================================================
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  table_id uuid references restaurant_tables(id) on delete set null,
  total_price numeric(10,2) not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid')),
  order_status text not null default 'pending' check (order_status in ('pending','cooking','done')),
  order_type text not null default 'dine_in' check (order_type in ('dine_in','takeaway','delivery')),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table orders enable row level security;
create policy "All authenticated can view orders" on orders for select using (auth.role() = 'authenticated');
create policy "Cashiers and admins can manage orders" on orders for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin','cashier'))
);

-- ============================================================
-- order_items
-- ============================================================
create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_id uuid not null references menus(id) on delete restrict,
  quantity int not null default 1,
  note text,
  price numeric(10,2) not null,
  order_status text not null default 'pending' check (order_status in ('pending','cooking','done')),
  created_at timestamptz default now()
);

alter table order_items enable row level security;
create policy "All authenticated can view order_items" on order_items for select using (auth.role() = 'authenticated');
create policy "Cashiers and admins can manage order_items" on order_items for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin','cashier'))
);
create policy "Kitchen can update order_items" on order_items for update using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin','cashier','kitchen'))
);

-- ============================================================
-- payments
-- ============================================================
create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  payment_method text not null check (payment_method in ('cash','qr_promptpay','transfer','credit_card')),
  amount numeric(10,2) not null,
  paid_at timestamptz default now()
);

alter table payments enable row level security;
create policy "All authenticated can view payments" on payments for select using (auth.role() = 'authenticated');
create policy "Cashiers and admins can manage payments" on payments for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin','cashier'))
);

-- ============================================================
-- Realtime
-- ============================================================
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;
alter publication supabase_realtime add table restaurant_tables;
