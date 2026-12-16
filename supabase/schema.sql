-- Run this in the Supabase SQL editor.
-- The app uses the service role key on the server only.

create table if not exists public.sites (
  edit_token text primary key,
  slug text unique,
  published boolean not null default false,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists sites_published_slug_idx
  on public.sites (slug)
  where published = true;

alter table public.sites enable row level security;

insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do update set public = true;
