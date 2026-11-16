-- เพิ่มคอลัมน์สำหรับโหมดเต็มจอ + นาฬิกามุม (รันใน Supabase > SQL Editor)
alter table public.display_settings
  add column if not exists layout_mode text default 'normal',
  add column if not exists clock_corner text default 'tr',
  add column if not exists clock_bg integer default 55;
