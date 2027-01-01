-- Deities Chess: shared games. Send a game to a friend or as a link, and play it by turns, whenever each of you has time.
-- Needs update-friends.sql. Paste all of this into the Supabase SQL Editor and press Run. It only adds new things:
-- accounts, ratings and friends are not changed. It is safe to run again.

-- One row for each game. A game sent as a link has an empty seat until somebody opens the link.
--   turn    who acts next (w or b), empty once the game is over
--   status  active, over, or declined (the friend did not want to play)
--   seq     counts every saved step, so an old copy of the game can never overwrite a newer one
create table if not exists public.shared_games (
  code text primary key check (code ~ '^[0-9A-F]{10}$'),
  creator uuid not null references public.profiles(id) on delete cascade,
  white uuid references public.profiles(id) on delete cascade,
  black uuid references public.profiles(id) on delete cascade,
  state jsonb not null,
  board text not null,
  seq int not null default 1,
  turn text check (turn in ('w','b')),
  status text not null default 'active' check (status in ('active','over','declined')),
  result text check (result in ('w','b','d')),
  white_moved boolean not null default false,
  black_moved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (white is not null or black is not null),
  check (white is null or black is null or white <> black)
);
create index if not exists shared_games_white on public.shared_games (white);
create index if not exists shared_games_black on public.shared_games (black);

-- Nobody can read or change the table directly, only through the functions below.
alter table public.shared_games enable row level security;
revoke all on public.shared_games from public, anon, authenticated;

-- The position as 64 letters (White in capitals), for the small boards in the list. Refuses anything that is not a game.
create or replace function public.shared_board(p_state jsonb)
returns text language plpgsql immutable set search_path = public as $$
declare r text;
begin
  if p_state is null or jsonb_typeof(p_state->'board') is distinct from 'array'
    or jsonb_array_length(p_state->'board') <> 64 or pg_column_size(p_state) > 1000000 then
    raise exception 'That is not a game.'; end if;
  select string_agg(case when jsonb_typeof(x.p) <> 'object' then '.'
    when x.p->>'c' = 'w' then upper(x.p->>'t') else lower(x.p->>'t') end, '' order by x.i) into r
    from jsonb_array_elements(p_state->'board') with ordinality as x(p, i);
  if r is null or r !~ '^[KQRBNPkqrbnp.]{64}$' then raise exception 'That is not a game.'; end if;
  return r;
end $$;

-- What a player is told about one of their games. The whole game only comes along when p_full is true.
create or replace function public.shared_info(g public.shared_games, me uuid, p_full boolean)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', g.code, 'me', case when g.white = me then 'w' else 'b' end, 'mine', g.creator = me,
    'seq', g.seq, 'turn', g.turn, 'status', g.status, 'result', g.result, 'board', g.board,
    'move', g.state->'moveNo', 'phase', g.state->>'phase', 'chaos', g.state->'chaos', 'modes', g.state->'modes',
    'moved', case when g.white = me then g.white_moved else g.black_moved end,
    'oppmoved', case when g.white = me then g.black_moved else g.white_moved end,
    'ago', extract(epoch from now() - g.updated_at)::int,
    'opp', (select jsonb_build_object('id', p.id, 'username', p.username, 'rating', p.rating, 'fav', to_jsonb(p)->>'fav')
      from profiles p where p.id = case when g.white = me then g.black else g.white end)
  ) || case when p_full then jsonb_build_object('state', g.state) else '{}'::jsonb end
$$;

-- All games of the player: the running ones, and those that ended in the last two weeks.
create or replace function public.shared_list()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := friend_me(); r jsonb;
begin
  select coalesce(jsonb_agg(shared_info(g, me, false) order by g.updated_at desc), '[]'::jsonb) into r
    from shared_games g where me in (g.white, g.black)
      and (g.status = 'active' or (g.updated_at > now() - interval '14 days' and (g.status = 'over' or g.creator = me)));
  return r;
end $$;

-- Start a game. With a friend it appears in their list; without one, whoever opens the link first takes the empty seat.
create or replace function public.shared_new(p_friend uuid, p_colour text, p_state jsonb, p_turn text)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); c text; pos text := shared_board(p_state);
begin
  if p_colour is null or p_colour not in ('w','b') or p_turn is null or p_turn not in ('w','b') then
    raise exception 'That is not a game.'; end if;
  if p_friend is not null and not exists (select 1 from friendships where status = 'friends'
    and ((a = me and b = p_friend) or (a = p_friend and b = me))) then
    raise exception 'You can only send games to friends. Send the link to anyone else.'; end if;
  if (select count(*) from shared_games where creator = me and status = 'active') >= 40 then
    raise exception 'You have 40 games running. Finish some of them first.'; end if;
  c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  insert into shared_games (code, creator, white, black, state, board, turn)
    values (c, me, case when p_colour = 'w' then me else p_friend end,
      case when p_colour = 'b' then me else p_friend end, p_state, pos, p_turn);
  return c;
end $$;

-- Open a game from its link. The first player to open a game with an empty seat sits down on it.
create or replace function public.shared_open(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); g shared_games;
begin
  select * into g from shared_games where code = upper(p_code) for update;
  if not found then raise exception 'This game does not exist any more.'; end if;
  if me is distinct from g.white and me is distinct from g.black then
    if g.status <> 'active' or (g.white is not null and g.black is not null) then
      raise exception 'This game already has two players.'; end if;
    update shared_games set white = coalesce(white, me), black = coalesce(black, me), updated_at = now()
      where code = g.code returning * into g;
  end if;
  return shared_info(g, me, true);
end $$;

-- Has anything happened since step p_seq? Used while the game is open on the screen.
create or replace function public.shared_get(p_code text, p_seq int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := friend_me(); g shared_games;
begin
  select * into g from shared_games where code = p_code and me in (white, black);
  if not found then raise exception 'This game does not exist any more.'; end if;
  return shared_info(g, me, g.seq <> p_seq);
end $$;

-- Save what the player did. p_seq is the step they started from: if the game has moved on since, nothing is saved.
-- Out of turn only one thing is possible: to resign.
create or replace function public.shared_save(p_code text, p_seq int, p_state jsonb, p_turn text, p_result text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); g shared_games; mine text; pos text := shared_board(p_state);
begin
  select * into g from shared_games where code = p_code and me in (white, black) for update;
  if not found then raise exception 'This game does not exist any more.'; end if;
  if g.seq <> p_seq or g.status <> 'active' then return shared_info(g, me, true) || '{"stale":true}'::jsonb; end if;
  mine := case when g.white = me then 'w' else 'b' end;
  if p_result is null and (p_turn is null or p_turn not in ('w','b')) then raise exception 'That is not a game.'; end if;
  if p_result is not null and p_result not in ('w','b','d') then raise exception 'Unknown result.'; end if;
  if g.turn <> mine and (p_result is null or p_result = mine or p_result = 'd') then
    raise exception 'It is not your turn.'; end if;
  update shared_games set state = p_state, board = pos, seq = seq + 1,
    turn = case when p_result is null then p_turn end, result = p_result,
    status = case when p_result is null then 'active' else 'over' end,
    white_moved = white_moved or mine = 'w', black_moved = black_moved or mine = 'b', updated_at = now()
    where code = g.code returning * into g;
  return shared_info(g, me, false);
end $$;

-- Take a game back that the friend has not touched yet, or say no to one before the first move.
create or replace function public.shared_drop(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := friend_me(); g shared_games; i_moved boolean; they_moved boolean;
begin
  select * into g from shared_games where code = p_code and me in (white, black) for update;
  if not found then return; end if;
  i_moved := case when g.white = me then g.white_moved else g.black_moved end;
  they_moved := case when g.white = me then g.black_moved else g.white_moved end;
  if g.creator = me and (g.status = 'declined' or (g.status = 'active' and not they_moved)) then
    delete from shared_games where code = g.code;
  elsif g.creator <> me and g.status = 'active' and not i_moved then
    update shared_games set status = 'declined', turn = null, updated_at = now() where code = g.code;
  else raise exception 'This game has already begun. You can resign it instead.';
  end if;
end $$;

revoke all on function public.shared_board(jsonb) from public, anon, authenticated;
revoke all on function public.shared_info(public.shared_games, uuid, boolean) from public, anon, authenticated;
revoke all on function public.shared_list() from public, anon;
revoke all on function public.shared_new(uuid, text, jsonb, text) from public, anon;
revoke all on function public.shared_open(text) from public, anon;
revoke all on function public.shared_get(text, int) from public, anon;
revoke all on function public.shared_save(text, int, jsonb, text, text) from public, anon;
revoke all on function public.shared_drop(text) from public, anon;
grant execute on function public.shared_list() to authenticated;
grant execute on function public.shared_new(uuid, text, jsonb, text) to authenticated;
grant execute on function public.shared_open(text) to authenticated;
grant execute on function public.shared_get(text, int) to authenticated;
grant execute on function public.shared_save(text, int, jsonb, text, text) to authenticated;
grant execute on function public.shared_drop(text) to authenticated;

-- Let the website see the new functions straight away.
notify pgrst, 'reload schema';
