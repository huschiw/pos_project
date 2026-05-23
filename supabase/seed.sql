-- ============================================================
-- CafePOS Seed Data
-- Run this AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- Categories
insert into categories (name) values
  ('กาแฟ'),
  ('ชา'),
  ('เครื่องดื่มปั่น'),
  ('น้ำผลไม้'),
  ('อาหาร'),
  ('ของหวาน'),
  ('ขนม')
on conflict do nothing;

-- Menus (กาแฟ)
insert into menus (name, price, category_id, description, status) values
  ('อเมริกาโน่ร้อน', 55, (select id from categories where name = 'กาแฟ'), 'กาแฟดำร้อน เข้มข้น', 'available'),
  ('อเมริกาโน่เย็น', 60, (select id from categories where name = 'กาแฟ'), 'กาแฟดำเย็น เข้มข้น', 'available'),
  ('ลาเต้ร้อน', 65, (select id from categories where name = 'กาแฟ'), 'กาแฟผสมนมร้อน', 'available'),
  ('ลาเต้เย็น', 70, (select id from categories where name = 'กาแฟ'), 'กาแฟผสมนมเย็น', 'available'),
  ('คาปูชิโน่', 65, (select id from categories where name = 'กาแฟ'), 'กาแฟคาปูชิโน่', 'available'),
  ('มอคค่าร้อน', 70, (select id from categories where name = 'กาแฟ'), 'กาแฟช็อคโกแลต', 'available'),
  ('มอคค่าเย็น', 75, (select id from categories where name = 'กาแฟ'), 'กาแฟช็อคโกแลตเย็น', 'available'),
  ('เอสเพรสโซ่', 50, (select id from categories where name = 'กาแฟ'), 'กาแฟเข้มข้น shot เดียว', 'available'),
  ('ดับเบิ้ลเอสเพรสโซ่', 60, (select id from categories where name = 'กาแฟ'), 'กาแฟเข้มข้น 2 shot', 'available'),
  ('กาแฟโบราณ', 45, (select id from categories where name = 'กาแฟ'), 'กาแฟโบราณหวานมัน', 'available')
on conflict do nothing;

-- Menus (ชา)
insert into menus (name, price, category_id, description, status) values
  ('ชาเขียวร้อน', 55, (select id from categories where name = 'ชา'), 'ชาเขียวญี่ปุ่น', 'available'),
  ('ชาเขียวเย็น', 60, (select id from categories where name = 'ชา'), 'ชาเขียวเย็นใส่นม', 'available'),
  ('ชานมไต้หวัน', 65, (select id from categories where name = 'ชา'), 'ชานมไต้หวันหอม', 'available'),
  ('ชานมไข่มุก', 75, (select id from categories where name = 'ชา'), 'ชานมใส่ไข่มุกเต็มแก้ว', 'available'),
  ('ชาไทยร้อน', 45, (select id from categories where name = 'ชา'), 'ชาไทยหวานมัน', 'available'),
  ('ชาไทยเย็น', 50, (select id from categories where name = 'ชา'), 'ชาไทยเย็นใส่นม', 'available'),
  ('มาตฉะลาเต้', 75, (select id from categories where name = 'ชา'), 'มาตฉะผสมนมสด', 'available')
on conflict do nothing;

-- Menus (เครื่องดื่มปั่น)
insert into menus (name, price, category_id, description, status) values
  ('สตรอเบอร์รี่ปั่น', 80, (select id from categories where name = 'เครื่องดื่มปั่น'), 'สตรอเบอร์รี่สดปั่น', 'available'),
  ('มะม่วงปั่น', 80, (select id from categories where name = 'เครื่องดื่มปั่น'), 'มะม่วงสุกปั่น', 'available'),
  ('ช็อคโกแลตปั่น', 85, (select id from categories where name = 'เครื่องดื่มปั่น'), 'ช็อคโกแลตปั่นเข้มข้น', 'available'),
  ('กาแฟปั่น', 80, (select id from categories where name = 'เครื่องดื่มปั่น'), 'กาแฟปั่นหวานมัน', 'available'),
  ('มาตฉะปั่น', 85, (select id from categories where name = 'เครื่องดื่มปั่น'), 'มาตฉะปั่นนมสด', 'available')
on conflict do nothing;

-- Menus (อาหาร)
insert into menus (name, price, category_id, description, status) values
  ('ขนมปังปิ้งเนยน้ำตาล', 35, (select id from categories where name = 'อาหาร'), 'ขนมปังปิ้งเนยน้ำตาลกรอบ', 'available'),
  ('ขนมปังปิ้งนูเทลล่า', 45, (select id from categories where name = 'อาหาร'), 'ขนมปังปิ้งนูเทลล่าช็อคโกแลต', 'available'),
  ('แซนวิชไข่', 55, (select id from categories where name = 'อาหาร'), 'แซนวิชไข่ดาว', 'available'),
  ('แซนวิชทูน่า', 65, (select id from categories where name = 'อาหาร'), 'แซนวิชทูน่ามายองเนส', 'available'),
  ('โจ๊กหมู', 50, (select id from categories where name = 'อาหาร'), 'โจ๊กหมูสับใส่ไข่', 'available')
on conflict do nothing;

-- Menus (ของหวาน)
insert into menus (name, price, category_id, description, status) values
  ('วาฟเฟิลเนยสด', 65, (select id from categories where name = 'ของหวาน'), 'วาฟเฟิลกรอบเนยสด', 'available'),
  ('วาฟเฟิลช็อคโกแลต', 75, (select id from categories where name = 'ของหวาน'), 'วาฟเฟิลราดช็อคโกแลต', 'available'),
  ('เค้กช็อคโกแลต', 85, (select id from categories where name = 'ของหวาน'), 'เค้กช็อคโกแลตชิ้นโต', 'available'),
  ('ครีมบรูเล่', 90, (select id from categories where name = 'ของหวาน'), 'ครีมบรูเล่ฝรั่งเศส', 'available'),
  ('ไอศครีมวานิลลา', 55, (select id from categories where name = 'ของหวาน'), 'ไอศครีมวานิลลา 2 scoop', 'available')
on conflict do nothing;

-- Menus (ขนม)
insert into menus (name, price, category_id, description, status) values
  ('คุกกี้ช็อคโกแลตชิพ', 45, (select id from categories where name = 'ขนม'), 'คุกกี้อบใหม่', 'available'),
  ('บราวนี่', 55, (select id from categories where name = 'ขนม'), 'บราวนี่เนื้อฉ่ำ', 'available'),
  ('มัฟฟินบลูเบอร์รี่', 55, (select id from categories where name = 'ขนม'), 'มัฟฟินบลูเบอร์รี่สด', 'available'),
  ('ครัวซอง', 45, (select id from categories where name = 'ขนม'), 'ครัวซองเนยสดกรอบ', 'available')
on conflict do nothing;

-- Restaurant Tables
insert into restaurant_tables (table_number, status) values
  ('T01', 'available'),
  ('T02', 'available'),
  ('T03', 'available'),
  ('T04', 'available'),
  ('T05', 'available'),
  ('T06', 'available'),
  ('T07', 'available'),
  ('T08', 'available'),
  ('T09', 'available'),
  ('T10', 'available'),
  ('T11', 'available'),
  ('T12', 'available'),
  ('VIP1', 'available'),
  ('VIP2', 'available'),
  ('BAR1', 'available')
on conflict do nothing;
