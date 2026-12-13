create table if not exists public.expenses (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  amount_kopecks integer not null check (amount_kopecks > 0 and amount_kopecks <= 1000000000),
  category_id text not null,
  category_name text not null check (char_length(btrim(category_name)) between 1 and 30),
  expense_date date not null,
  comment text not null default '' check (char_length(comment) <= 120),
  created_at timestamptz not null default now()
);

alter table public.expenses enable row level security;

revoke all on table public.expenses from public, anon;
grant select, insert, update, delete on table public.expenses to authenticated;

drop policy if exists "Users can read own expenses" on public.expenses;
create policy "Users can read own expenses"
  on public.expenses for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own expenses" on public.expenses;
create policy "Users can insert own expenses"
  on public.expenses for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own expenses" on public.expenses;
create policy "Users can update own expenses"
  on public.expenses for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own expenses" on public.expenses;
create policy "Users can delete own expenses"
  on public.expenses for delete to authenticated
  using ((select auth.uid()) = user_id);
-- ИДЗ2: ограничение избыточных разрешений пользователей.
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.expenses
FROM authenticated;
