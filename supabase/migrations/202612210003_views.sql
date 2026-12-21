begin;
create table public.page_views (target text primary key, total bigint not null default 0);
create table kp_private.view_receipts (receipt text primary key, expires timestamptz not null);
create index kp_receipt_expiry on kp_private.view_receipts(expires);
alter table public.page_views enable row level security;
alter table kp_private.view_receipts enable row level security;
revoke all on public.page_views,kp_private.view_receipts from public,anon,authenticated;
grant select on public.page_views to authenticated;
create policy view_counts on public.page_views for select to authenticated
  using ((select kp_private.member_role()) is not null);

-- A caller can only increment an existing public target, once per visitor window.
create function public.kp_count_view(page text, visitor uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  kind text := split_part(page,'/',1);
  item text := split_part(page,'/',2);
  result bigint;
begin
  if visitor is null or page is null or not (
    page='home' or (page ~ '^(blog|videos|products)/[a-zA-Z0-9_-]{1,64}$' and (
      (kind='products' and exists(select from public.products where id::text=item and published))
      or (kind='blog' and exists(select from public.articles where id=item and published))
      or (kind='videos' and (item in ('black-hole','moon','sun')
        or exists(select from public.channel_videos where 'yt-'||youtube_id=item and published)
        or exists(select from public.articles where id=item and published and coalesce(payload->>'video','')<>'')))
    ))
  ) then return null; end if;
  insert into kp_private.view_receipts as vr (receipt,expires)
    values (encode(sha256(convert_to(page||':'||visitor::text,'UTF8')),'hex'), now()+interval '30 minutes')
    on conflict (receipt) do update set expires=excluded.expires where vr.expires<=now();
  if found then
    insert into public.page_views as pv (target,total) values (page,1)
      on conflict (target) do update set total=pv.total+1 returning total into result;
  else
    select total into result from public.page_views where target=page;
  end if;
  if random()<0.025 then delete from kp_private.view_receipts where expires<=now(); end if;
  return result;
end
$$;
revoke all on function public.kp_count_view(text,uuid) from public;
grant execute on function public.kp_count_view(text,uuid) to anon,authenticated;
commit;
