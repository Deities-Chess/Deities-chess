-- Deities Chess 1.6: a title for each account, chosen from the achievements the player has earned.
-- Run this once in the Supabase SQL editor. It is safe to run again.
alter table public.profiles add column if not exists title text check (title is null or title ~ '^[a-z]{2,16}$');

create or replace function public.set_title(p_title text)
returns public.profiles language plpgsql security definer set search_path = public as $$
declare r public.profiles;
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  if p_title is not null and p_title !~ '^[a-z]{2,16}$' then raise exception 'Unknown title.'; end if;
  update profiles set title = p_title where id = auth.uid() returning * into r;
  if not found then raise exception 'Choose a username first.'; end if;
  return r;
end $$;

revoke all on function public.set_title(text) from public, anon;
grant execute on function public.set_title(text) to authenticated;
