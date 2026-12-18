-- Worksheet submissions (typed in the app or read from a photo of a handwritten sheet).
-- Private to the athlete: coaches and parents see progress, never the answers.
-- Feeds the athlete's Year in Review.

create table public.worksheet_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module int not null check (module between 1 and 8),
  answers jsonb not null default '{}'::jsonb,       -- field id -> text, list, number or Mon..Sun booleans
  ratings smallint[] not null default '{}',         -- 1-5 per 30-second check-in statement, 0 = skipped
  source text not null default 'typed' check (source in ('typed', 'photo')),
  photo_path text,                                  -- object in the worksheet-photos bucket
  created_at timestamptz not null default now()
);
create index worksheet_entries_user_year on public.worksheet_entries (user_id, created_at);

alter table public.worksheet_entries enable row level security;
create policy "own worksheet entries" on public.worksheet_entries
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Photos of handwritten sheets, stored under <user id>/<entry id>.jpg, private to the athlete.
insert into storage.buckets (id, name, public) values ('worksheet-photos', 'worksheet-photos', false)
  on conflict (id) do nothing;
create policy "own worksheet photos read" on storage.objects for select
  using (bucket_id = 'worksheet-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own worksheet photos write" on storage.objects for insert
  with check (bucket_id = 'worksheet-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own worksheet photos delete" on storage.objects for delete
  using (bucket_id = 'worksheet-photos' and (storage.foldername(name))[1] = auth.uid()::text);
