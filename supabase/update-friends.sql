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
