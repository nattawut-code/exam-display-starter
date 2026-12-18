-- เพิ่มคอลัมน์สำหรับ "นับถอยหลังเวลาสอบ" (รันครั้งเดียวใน Supabase > SQL Editor)
alter table public.display_settings
  add column if not exists countdown_title text,
  add column if not exists countdown_start timestamptz,
  add column if not exists countdown_end timestamptz,
  add column if not exists countdown_warn integer default 15;
