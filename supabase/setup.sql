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
  fav text check (fav in ('assassin','horse','martyr','escort','cupid','joker','minstrel','reficul')),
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

alter table public.profiles add column if not exists fav text check (fav in ('assassin','horse','martyr','escort','cupid','joker','minstrel','reficul'));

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

-- Deities Chess: friend list. Friend requests, friends, who is online, and invitations to a game.
-- Paste all of this into the Supabase SQL Editor and press Run. It only adds new things: accounts, ratings and
-- games are not changed. It is safe to run again.

-- One row for each pair of players. status:
--   pending    a has asked b
--   friends    b said yes
--   declined   b said no. a is not told, and cannot ask again
--   withdrawn  b said no, then a took the request back (so a no longer sees it, and still cannot ask again)
create table if not exists public.friendships (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','friends','declined','withdrawn')),
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create unique index if not exists friendships_pair on public.friendships (least(a, b), greatest(a, b));
create index if not exists friendships_b on public.friendships (b);

-- When each player was last seen, and whether they are in an online game.
create table if not exists public.player_presence (
  id uuid primary key references public.profiles(id) on delete cascade,
  seen_at timestamptz not null default now(),
  playing boolean not null default false
);

-- An invitation to a game: one at a time for each host.
create table if not exists public.game_invites (
  host uuid primary key references public.profiles(id) on delete cascade,
  guest uuid not null references public.profiles(id) on delete cascade,
  code text not null check (code ~ '^[A-Z0-9]{6}$'),
  declined boolean not null default false,
  created_at timestamptz not null default now(),
  check (host <> guest)
);
create index if not exists game_invites_guest on public.game_invites (guest);

-- Nobody can read or change these tables directly, only through the functions below.
alter table public.friendships enable row level security;
alter table public.player_presence enable row level security;
alter table public.game_invites enable row level security;
revoke all on public.friendships, public.player_presence, public.game_invites from public, anon, authenticated;

-- Used by the other functions: the player who is logged in.
create or replace function public.friend_me()
returns uuid language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in first.'; end if;
  if not exists (select 1 from profiles where id = auth.uid()) then
    raise exception 'Choose a username first.'; end if;
  return auth.uid();
end $$;

-- Everything the friend list shows. Calling it also marks the player as online.
--   state: friend, in (they asked you), out (you asked them)
--   presence: online, playing, offline (only for friends)
--   invite: the code of a game this friend is waiting in for you
--   invited: sent or declined, for your own invitation to this friend
create or replace function public.friends_sync(p_playing boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); r jsonb;
begin
  insert into player_presence (id, seen_at, playing) values (me, now(), coalesce(p_playing, false))
    on conflict (id) do update set seen_at = now(), playing = excluded.playing;
  select coalesce(jsonb_agg(x.j order by x.o, x.n), '[]'::jsonb) into r from (
    select lower(p.username) as n,
      case when f.status <> 'friends' then 1 else 0 end as o,
      jsonb_build_object(
        'id', p.id, 'username', p.username, 'rating', p.rating,
        'fav', to_jsonb(p)->>'fav', 'title', to_jsonb(p)->>'title',
        'state', case when f.status = 'friends' then 'friend' when f.a = me then 'out' else 'in' end,
        'presence', case when f.status <> 'friends' then null
          when s.seen_at is null or s.seen_at < now() - interval '100 seconds' then 'offline'
          when s.playing then 'playing' else 'online' end,
        'invite', case when f.status = 'friends' then i.code end,
        'invited', case when f.status = 'friends' and o.host is not null
          then case when o.declined then 'declined' else 'sent' end end
      ) as j
    from friendships f
    join profiles p on p.id = case when f.a = me then f.b else f.a end
    left join player_presence s on s.id = p.id
    left join game_invites i on i.host = p.id and i.guest = me and not i.declined
      and i.created_at > now() - interval '30 minutes' and s.seen_at > now() - interval '150 seconds'
    left join game_invites o on o.host = me and o.guest = p.id
      and o.created_at > now() - interval '30 minutes'
    where (f.a = me and f.status <> 'withdrawn') or (f.b = me and f.status in ('pending','friends'))
  ) x;
  return r;
end $$;

-- Ask a player to be friends, by username. If they have already asked you, you become friends.
create or replace function public.friend_request(p_username text)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); them profiles; f friendships;
begin
  select * into them from profiles where lower(username) = lower(trim(p_username));
  if not found then raise exception 'There is no player with that username.'; end if;
  if them.id = me then raise exception 'That is you. Enter a friend''s username.'; end if;
  select * into f from friendships where (a = me and b = them.id) or (a = them.id and b = me) for update;
  if not found then
    if (select count(*) from friendships where a = me and status <> 'friends') >= 50 then
      raise exception 'You have too many open friend requests. Take some back first.'; end if;
    if (select count(*) from friendships where me in (a, b) and status = 'friends') >= 200 then
      raise exception 'Your friend list is full.'; end if;
    begin
      insert into friendships (a, b) values (me, them.id);
    exception when unique_violation then raise exception 'Please try again.';
    end;
    return 'sent';
  end if;
  if f.status = 'friends' then raise exception 'You are already friends.'; end if;
  if f.b = me then
    -- they asked first (or you once declined them): adding them makes you friends, unless they took it back
    if f.status = 'withdrawn' then
      update friendships set a = me, b = them.id, status = 'pending', created_at = now() where a = f.a and b = f.b;
      return 'sent';
    end if;
    update friendships set status = 'friends', created_at = now() where a = f.a and b = f.b;
    return 'friends';
  end if;
  if f.status = 'withdrawn' then
    update friendships set status = 'declined' where a = f.a and b = f.b;
    return 'sent';
  end if;
  raise exception 'You have already sent them a request.';
end $$;

-- Answer a friend request.
create or replace function public.friend_answer(p_player uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me();
begin
  update friendships set status = case when p_accept then 'friends' else 'declined' end, created_at = now()
    where a = p_player and b = me and status = 'pending';
  if not found then raise exception 'That friend request is no longer there.'; end if;
end $$;

-- Remove a friend, or take back a request you sent.
create or replace function public.friend_remove(p_player uuid)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me();
begin
  delete from friendships where ((a = me and b = p_player) or (a = p_player and b = me)) and status = 'friends';
  delete from friendships where a = me and b = p_player and status = 'pending';
  update friendships set status = 'withdrawn' where a = me and b = p_player and status = 'declined';
  delete from game_invites where (host = me and guest = p_player) or (host = p_player and guest = me);
end $$;

-- Invite a friend to the online game you are hosting. Without a friend, the invitation is taken back.
create or replace function public.game_invite(p_player uuid default null, p_code text default null)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me();
begin
  if p_player is null then delete from game_invites where host = me; return; end if;
  if p_code is null or p_code !~ '^[A-Z0-9]{6}$' then raise exception 'Unknown game code.'; end if;
  if not exists (select 1 from friendships where status = 'friends'
    and ((a = me and b = p_player) or (a = p_player and b = me))) then
    raise exception 'You can only invite friends.'; end if;
  insert into game_invites (host, guest, code) values (me, p_player, p_code)
    on conflict (host) do update set guest = excluded.guest, code = excluded.code, declined = false, created_at = now();
end $$;

-- Say no to an invitation.
create or replace function public.game_decline(p_player uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update game_invites set declined = true where host = p_player and guest = friend_me();
end $$;

revoke all on function public.friend_me() from public, anon, authenticated;
revoke all on function public.friends_sync(boolean) from public, anon;
revoke all on function public.friend_request(text) from public, anon;
revoke all on function public.friend_answer(uuid, boolean) from public, anon;
revoke all on function public.friend_remove(uuid) from public, anon;
revoke all on function public.game_invite(uuid, text) from public, anon;
revoke all on function public.game_decline(uuid) from public, anon;
grant execute on function public.friends_sync(boolean) to authenticated;
grant execute on function public.friend_request(text) to authenticated;
grant execute on function public.friend_answer(uuid, boolean) to authenticated;
grant execute on function public.friend_remove(uuid) to authenticated;
grant execute on function public.game_invite(uuid, text) to authenticated;
grant execute on function public.game_decline(uuid) to authenticated;

-- Let the website see the new functions straight away.
notify pgrst, 'reload schema';
