-- Create Sessions Table
create table if not exists public.sessions (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id),
  status text check (status in ('active', 'completed', 'abandoned')) default 'active',
  total_confusion_time int default 0
);

-- Create Gaze Events Table
create table if not exists public.gaze_events (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.sessions(id) not null,
  zone_name text not null,
  dwell_time_ms int default 0,
  revisit_count int default 0,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- Create Heatmap Data Table (Optional)
create table if not exists public.heatmap_data (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.sessions(id) not null,
  x_coordinate double precision not null,
  y_coordinate double precision not null,
  page_path text not null,
  viewport_w int,
  viewport_h int,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- (Optional) Enable RLS on public tables (does NOT require altering auth.users).
-- If you want no RLS at all, remove or comment out the three ALTER TABLE lines below.
alter table public.sessions enable row level security;
alter table public.gaze_events enable row level security;
alter table public.heatmap_data enable row level security;

-- Realtime publication setup (may require elevated privileges).
-- If you get permission errors here, run these as the project owner or via the service_role.
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for table public.sessions, public.gaze_events;
commit;