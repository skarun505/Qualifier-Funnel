-- Append-only analytics table for Program Pre-Qualifier Funnel
-- Run this once in Supabase Dashboard -> SQL Editor

create table if not exists public.funnel_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  type text not null check (
    type in (
      'page_view',
      'quiz_start',
      'quiz_pass',
      'quiz_fail',
      'cross_sell_click',
      'apply_click'
    )
  ),
  program text not null,
  from_program text,
  question_id text,
  reason text,
  campaign text,
  source text,
  at timestamptz not null default now()
);

create index if not exists funnel_events_at_idx on public.funnel_events (at desc);
create index if not exists funnel_events_program_idx on public.funnel_events (program);
create index if not exists funnel_events_session_idx on public.funnel_events (session_id);
create index if not exists funnel_events_type_idx on public.funnel_events (type);

-- Enable Row Level Security (service_role bypasses RLS; anon/public has zero access)
alter table public.funnel_events enable row level security;

-- Block ALL UPDATE and DELETE operations permanently (even for service_role)
create or replace function public.prevent_funnel_events_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'funnel_events is append-only: % is not allowed', TG_OP;
end;
$$;

drop trigger if exists funnel_events_no_update on public.funnel_events;
create trigger funnel_events_no_update
  before update on public.funnel_events
  for each row execute function public.prevent_funnel_events_mutation();

drop trigger if exists funnel_events_no_delete on public.funnel_events;
create trigger funnel_events_no_delete
  before delete on public.funnel_events
  for each row execute function public.prevent_funnel_events_mutation();
