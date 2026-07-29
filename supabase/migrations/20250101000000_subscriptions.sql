-- Migration: subscriptions table + is_pro() function + invoice limit RLS

-- 1. SUBSCRIPTIONS TABLE (tracks Midtrans payment states)
create table if not exists public.subscriptions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null,
    status text not null default 'pending',
    order_id text unique not null,
    gross_amount numeric not null,
    paid_at timestamptz,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create index if not exists idx_subscriptions_user_id on subscriptions(user_id);
create index if not exists idx_subscriptions_order_id on subscriptions(order_id);
create index if not exists idx_subscriptions_status on subscriptions(status);

-- Trigger untuk update updated_at
drop trigger if exists tr_subscriptions_updated_at on subscriptions;
create trigger tr_subscriptions_updated_at
before update on subscriptions
for each row execute function set_updated_at();

-- RLS
alter table subscriptions enable row level security;

drop policy if exists "Users can view own subscriptions" on subscriptions;
create policy "Users can view own subscriptions"
on subscriptions for select
using (auth.uid() = user_id);

-- 2. is_pro() HELPER FUNCTION
-- Computes Pro status from subscriptions table, never from a raw boolean.
-- This prevents dirty state from failed mid-transaction payments.
create or replace function public.is_pro(user_id uuid)
returns boolean as $$
  select exists (
    select 1 from public.subscriptions
    where subscriptions.user_id = $1
    and status = 'active'
  );
$$ language sql security definer;

-- 3. INVOICE LIMIT RLS
-- Free users max 5 invoices. Pro users unlimited.
drop policy if exists "Free users max 5 invoices" on invoices;
create policy "Free users max 5 invoices"
on invoices for insert
with check (
  public.is_pro(auth.uid()) = true
  or
  (select count(*) from public.invoices where user_id = auth.uid()) < 5
);

-- 4. CLEANUP ABANDONED ACCOUNTS (optional, run via cron)
-- Deletes Free users created > 30 days ago who never saved invoices or paid
-- Uses security definer with auth schema access
create or replace function public.cleanup_abandoned_accounts()
returns void as $$
begin
  delete from auth.users
  where created_at < now() - interval '30 days'
    and id not in (select distinct user_id from public.subscriptions where status = 'active')
    and id not in (select distinct user_id from public.invoices);
end;
$$ language plpgsql security definer;
-- ponytail: Supabase managed auth may reject direct DELETE from auth.users.
-- If it fails, replace with Supabase Admin API call via pg_net or edge function.
