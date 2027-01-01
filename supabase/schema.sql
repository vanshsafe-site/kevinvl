-- Emotion Estate: per-user cloud sync for Google Sign-In via Supabase.
-- Applied via Supabase migration `create_user_data_sync`.

create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  chats jsonb not null default '[]'::jsonb,
  active_chat_id text,
  journal_draft text not null default '',
  journal_entries jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Automatically refresh updated_at on every update (locked search_path).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_data_set_updated_at on public.user_data;
create trigger user_data_set_updated_at
  before update on public.user_data
  for each row execute function public.set_updated_at();

-- Explicit least-privilege table grants for Data API.
revoke all on public.user_data from public, anon;
grant select, insert, update, delete on public.user_data to authenticated;

-- Strict Row-Level Security: each signed-in user can only access their own row.
alter table public.user_data enable row level security;

drop policy if exists "Users read own data" on public.user_data;
create policy "Users read own data"
  on public.user_data for select
  to authenticated
  using ( (select auth.uid()) = user_id );

drop policy if exists "Users insert own data" on public.user_data;
create policy "Users insert own data"
  on public.user_data for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Users update own data" on public.user_data;
create policy "Users update own data"
  on public.user_data for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

drop policy if exists "Users delete own data" on public.user_data;
create policy "Users delete own data"
  on public.user_data for delete
  to authenticated
  using ( (select auth.uid()) = user_id );
