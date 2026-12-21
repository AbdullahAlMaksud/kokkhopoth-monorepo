begin;
create table public.articles (
  id text primary key check (id ~ '^[a-z0-9-]{1,64}$'),
  payload jsonb not null check (jsonb_typeof(payload)='object' and payload->>'id'=id
    and jsonb_typeof(payload->'paragraphs')='array' and payload ?& array['paragraphs','id','title']),
  published boolean not null default false, updated timestamptz not null default now()
);
create index kp_articles_updated on public.articles(updated desc) where published;
create table public.daily_pins (
  day date primary key, story_id text not null references public.articles(id)
);
create table public.inbox (
  url text primary key check (url like 'https://%'), title text not null,
  source text not null, added timestamptz not null default now()
);
create index kp_inbox_added on public.inbox(added desc);
create table public.channel_videos (
  youtube_id text primary key check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (length(title) between 1 and 180),
  published boolean not null default false, updated timestamptz not null default now()
);
create index kp_videos_updated on public.channel_videos(updated desc) where published;
create table public.products (
  id uuid primary key default gen_random_uuid(), name text not null,
  type text not null, description text not null, image text not null,
  price integer not null check(price>=0), published boolean not null default false,
  updated timestamptz not null default now()
);

do $$
declare tbl text;
begin
  foreach tbl in array array['articles','daily_pins','inbox','channel_videos','products']
  loop
    execute format('alter table public.%I enable row level security',tbl);
    execute format('revoke all on public.%I from public,anon,authenticated',tbl);
    execute format('grant select,insert,update on public.%I to authenticated',tbl);
    execute format('create policy editors on public.%I for all to authenticated
      using ((select kp_private.member_role()) in (''owner'',''editor''))
      with check ((select kp_private.member_role()) in (''owner'',''editor''))',tbl);
    if tbl <> 'inbox' then
      execute format('grant select on public.%I to anon',tbl);
      if tbl <> 'daily_pins' then
        execute format('create policy published_content on public.%I for select to anon,authenticated using (published)',tbl);
      end if;
    end if;
  end loop;
end
$$;
create policy published_pins on public.daily_pins for select to anon,authenticated
  using (exists (select 1 from public.articles a where a.id=story_id and a.published));
commit;
