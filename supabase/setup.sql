-- Deities Chess: accounts and Elo ratings. Paste all of this into Supabase's SQL Editor and press Run.

-- Player profiles: anyone can read them (for the leaderboard); nobody can write to them directly.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  rating int not null default 800,
  games int not null default 0,
  wins int not null default 0,
  losses int not null default 0,
  draws int not null default 0,
  fav text check (fav in ('assassin','horse','martyr','escort','cupid','joker')),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_ci on public.profiles (lower(username));
create index if not exists profiles_rating on public.profiles (rating desc);
alter table public.profiles enable row level security;
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles for select to anon, authenticated using (true);
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;

-- Rated games: both players report the result; ratings change only when the two reports agree.
create table if not exists public.rated_games (
  game_id text primary key check (length(game_id) between 6 and 64),
  white uuid not null references public.profiles(id) on delete cascade,
  black uuid not null references public.profiles(id) on delete cascade,
  white_report text check (white_report in ('w','b','d')),
  black_report text check (black_report in ('w','b','d')),
  status text not null default 'pending' check (status in ('pending','rated','disputed')),
  white_before int, black_before int, white_change int, black_change int,
  created_at timestamptz not null default now(),
  rated_at timestamptz,
  check (white <> black)
);
alter table public.rated_games enable row level security;
drop policy if exists "players see their own games" on public.rated_games;
create policy "players see their own games" on public.rated_games for select to authenticated using (auth.uid() in (white, black));
revoke all on public.rated_games from anon, authenticated;
grant select on public.rated_games to authenticated;

-- Choose a username after signing up (once).
create or replace function public.create_profile(p_username text)
returns public.profiles language plpgsql security definer set search_path = public as $$
declare r public.profiles;
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  select * into r from profiles where id = auth.uid();
  if found then return r; end if;
  if p_username is null or p_username !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'Usernames are 3 to 20 letters, digits or _.'; end if;
  begin
    insert into profiles (id, username) values (auth.uid(), p_username) returning * into r;
  exception when unique_violation then raise exception 'That username is taken.';
  end;
  return r;
end $$;

-- Report the result of an online game: p_result is 'w' (White won), 'b' (Black won) or 'd' (draw).
create or replace function public.report_result(p_game text, p_white uuid, p_black uuid, p_result text)
returns public.rated_games language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); g rated_games; pw profiles; pb profiles;
  sw numeric; ew numeric; kw int; kb int; dw int; db int;
begin
  if me is null then raise exception 'Please log in first.'; end if;
  if p_result not in ('w','b','d') then raise exception 'Unknown result.'; end if;
  if p_white = p_black or me not in (p_white, p_black) then raise exception 'Not your game.'; end if;
  if not exists (select 1 from profiles where id = p_white) or not exists (select 1 from profiles where id = p_black) then
    raise exception 'Both players need an account.'; end if;
  insert into rated_games (game_id, white, black) values (p_game, p_white, p_black) on conflict (game_id) do nothing;
  select * into g from rated_games where game_id = p_game for update;
  if g.white <> p_white or g.black <> p_black then raise exception 'Game mismatch.'; end if;
  if g.status <> 'pending' then return g; end if;
  if me = g.white then update rated_games set white_report = p_result where game_id = p_game returning * into g;
  else update rated_games set black_report = p_result where game_id = p_game returning * into g; end if;
  if g.white_report is null or g.black_report is null then return g; end if;
  if g.white_report <> g.black_report then
    update rated_games set status = 'disputed' where game_id = p_game returning * into g; return g; end if;
  -- standard Elo: K = 40 for a player's first 30 games, then 20
  select * into pw from profiles where id = g.white for update;
  select * into pb from profiles where id = g.black for update;
  sw := case g.white_report when 'w' then 1 when 'b' then 0 else 0.5 end;
  ew := 1 / (1 + power(10, (pb.rating - pw.rating) / 400.0));
  kw := case when pw.games < 30 then 40 else 20 end;
  kb := case when pb.games < 30 then 40 else 20 end;
  dw := round(kw * (sw - ew));
  db := round(kb * ((1 - sw) - (1 - ew)));
  dw := greatest(100, pw.rating + dw) - pw.rating;
  db := greatest(100, pb.rating + db) - pb.rating;
  update profiles set rating = rating + dw, games = games + 1, wins = wins + (sw = 1)::int,
    losses = losses + (sw = 0)::int, draws = draws + (sw = 0.5)::int where id = g.white;
  update profiles set rating = rating + db, games = games + 1, wins = wins + (sw = 0)::int,
    losses = losses + (sw = 1)::int, draws = draws + (sw = 0.5)::int where id = g.black;
  update rated_games set status = 'rated', rated_at = now(), white_before = pw.rating, black_before = pb.rating,
    white_change = dw, black_change = db where game_id = p_game returning * into g;
  return g;
end $$;

-- Delete your own account, profile and games.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  delete from auth.users where id = auth.uid();
end $$;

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

revoke all on function public.create_profile(text) from public, anon;
revoke all on function public.set_favourite(text) from public, anon;
revoke all on function public.report_result(text, uuid, uuid, text) from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.create_profile(text) to authenticated;
grant execute on function public.report_result(text, uuid, uuid, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.set_favourite(text) to authenticated;

-- Deities Chess 1.6: a title for each account, chosen from the achievements the player has earned.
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
