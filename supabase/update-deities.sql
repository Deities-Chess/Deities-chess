-- Deities Chess: the Minstrel and Reficul can be chosen as favourite deity.
-- Run once in the Supabase SQL editor, after update-1.2.sql. Running it again does no harm.
-- Without it everything else works; only saving one of these two as favourite is refused.
alter table public.profiles drop constraint if exists profiles_fav_check;
alter table public.profiles add constraint profiles_fav_check
  check (fav in ('assassin','horse','martyr','escort','cupid','joker','minstrel','reficul'));

create or replace function public.set_favourite(p_deity text)
returns public.profiles language plpgsql security definer set search_path = public as $$
declare r public.profiles;
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  if p_deity is not null and p_deity not in ('assassin','horse','martyr','escort','cupid','joker','minstrel','reficul') then
    raise exception 'Unknown deity.'; end if;
  update profiles set fav = p_deity where id = auth.uid() returning * into r;
  if not found then raise exception 'Choose a username first.'; end if;
  return r;
end $$;

revoke all on function public.set_favourite(text) from public, anon;
grant execute on function public.set_favourite(text) to authenticated;
