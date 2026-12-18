-- Deities Chess 1.2: starting rating 800 and a favourite deity for each account.
alter table public.profiles alter column rating set default 800;
update public.profiles set rating = 800 where games = 0 and rating = 1200;
alter table public.profiles add column if not exists fav text check (fav in ('assassin','horse','martyr','escort','cupid','joker'));

create or replace function public.set_favourite(p_deity text)
returns public.profiles language plpgsql security definer set search_path = public as $$
declare r public.profiles;
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  if p_deity is not null and p_deity not in ('assassin','horse','martyr','escort','cupid','joker') then
    raise exception 'Unknown deity.'; end if;
  update profiles set fav = p_deity where id = auth.uid() returning * into r;
  if not found then raise exception 'Choose a username first.'; end if;
  return r;
end $$;

revoke all on function public.set_favourite(text) from public, anon;
grant execute on function public.set_favourite(text) to authenticated;
