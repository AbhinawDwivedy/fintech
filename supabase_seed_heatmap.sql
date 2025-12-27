-- Seed: create a session and 200 random heatmap points for /checkout
begin;

with s as (
  insert into public.sessions(status) values('active') returning id
)
insert into public.heatmap_data(session_id, x_coordinate, y_coordinate, page_path, viewport_w, viewport_h)
select s.id,
       (random() * 1280)::double precision,
       (random() * 800)::double precision,
       '/checkout',
       1280::int,
       800::int
from s, generate_series(1,200);

commit;
