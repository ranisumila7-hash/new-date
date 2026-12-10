-- Apply after web_dashboard.sql in a test project first.
begin;

create table public.sb_account_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('verification', 'deletion')),
  status text not null default 'pending' check (status in ('pending', 'completed', 'rejected')),
  created_at timestamptz not null default now()
);
create unique index sb_account_requests_one_pending
  on public.sb_account_requests (user_id, kind) where status = 'pending';
alter table public.sb_account_requests enable row level security;
revoke all on public.sb_account_requests from public, anon, authenticated;
grant insert (user_id, kind) on public.sb_account_requests to authenticated;
create policy "Users submit their own account requests"
  on public.sb_account_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

commit;
