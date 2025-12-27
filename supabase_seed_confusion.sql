-- Seed sample session + gaze_events to demonstrate confusion matrix
-- Run this in your Supabase SQL editor for demo data.

-- Insert one demo session and several gaze events showing zone transitions
with s as (
  insert into public.sessions (id, created_at, user_id, status, total_confusion_time)
  values (gen_random_uuid(), timezone('utc', now()), null, 'completed', 120000)
  returning id
)
insert into public.gaze_events (session_id, zone_name, dwell_time_ms, revisit_count, created_at)
select s.id, v.zone_name, v.dwell_ms, v.revisits, timezone('utc', now()) + (v.offset_seconds || ' seconds')::interval
from s,
  (values
    ('Landing', 800, 0, 1),
    ('Shop Grid', 600, 0, 3),
    ('Product', 1200, 0, 6),
    ('Add to Cart', 400, 0, 8),
    ('Cart', 700, 0, 12),
    ('Checkout', 1500, 0, 16),
    ('Tax Section', 1400, 0, 18),
    ('Platform Fee', 900, 0, 22),
    ('Total', 500, 0, 26),
    ('Terms', 300, 0, 30),
    ('Pay Button', 200, 0, 34),
    ('Complete', 50, 0, 38)
  ) as v(zone_name, dwell_ms, revisits, offset_seconds);

-- Add a 2nd session with slightly different transitions to create more transition variety
with s2 as (
  insert into public.sessions (id, created_at, user_id, status, total_confusion_time)
  values (gen_random_uuid(), timezone('utc', now()) - interval '1 day', null, 'completed', 90000)
  returning id
)
insert into public.gaze_events (session_id, zone_name, dwell_time_ms, revisit_count, created_at)
select s2.id, v.zone_name, v.dwell_ms, v.revisits, timezone('utc', now()) - interval '1 day' + (v.offset_seconds || ' seconds')::interval
from s2,
  (values
    ('Landing', 600, 0, 2),
    ('Shop Grid', 400, 0, 6),
    ('Product', 1000, 0, 9),
    ('Product', 1100, 1, 13),
    ('Add to Cart', 300, 0, 17),
    ('Cart', 500, 0, 20),
    ('Checkout', 1300, 0, 24),
    ('Tax Section', 1000, 0, 27),
    ('Tax Section', 900, 1, 31),
    ('Platform Fee', 700, 0, 35),
    ('Pay Button', 150, 0, 39),
    ('Complete', 60, 0, 43)
  ) as v(zone_name, dwell_ms, revisits, offset_seconds);

-- Optional: insert a few more synthetic sessions for volume
insert into public.sessions (id, created_at, user_id, status, total_confusion_time)
select gen_random_uuid(), timezone('utc', now()) - (i || ' hours')::interval, null, 'completed', 60000
from generate_series(2,6) as g(i);

-- For those sessions, insert random but plausible gaze transitions
do $$
declare
  sid uuid;
  zones text[] := array['Landing','Shop Grid','Product','Add to Cart','Cart','Checkout','Tax Section','Platform Fee','Total','Pay Button','Complete'];
  i int;
begin
  for sid in select id from public.sessions order by created_at desc limit 5 loop
    for i in 1..8 loop
      insert into public.gaze_events (session_id, zone_name, dwell_time_ms, revisit_count, created_at)
      values (sid, zones[(floor(random()*array_length(zones,1))+1)], (100 + floor(random()*1400))::int, 0, timezone('utc', now()) - (floor(random()*3600) || ' seconds')::interval);
    end loop;
  end loop;
end$$;

-- End of seed
