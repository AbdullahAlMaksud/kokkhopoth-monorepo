-- Kokkhopoth roles are assigned to Auth UUIDs, never to self-editable metadata.
begin;
create schema if not exists kp_private;
revoke all on schema kp_private from public, anon, authenticated;
grant usage on schema kp_private to authenticated;

create table public.team_members (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 80),
  email text not null,
  role text not null check (role in ('owner','editor','viewer','disabled'))
);
create unique index kp_one_owner on public.team_members(role) where role='owner';
alter table public.team_members enable row level security;
revoke all on public.team_members from public, anon, authenticated;
grant select on public.team_members to authenticated;

-- Read the live assignment and check that sign-out has not revoked the session.
create function kp_private.member_role() returns text
language sql stable security definer set search_path = '' as $$
  select m.role from public.team_members m
  join auth.sessions s on s.user_id=m.id
  join auth.users u on u.id=m.id
  where m.id=(select auth.uid()) and s.id=(auth.jwt()->>'session_id')::uuid
    and u.email_confirmed_at is not null and m.role <> 'disabled'
    and (u.banned_until is null or u.banned_until < now())
    and (s.not_after is null or s.not_after > now())
$$;
revoke all on function kp_private.member_role() from public, anon;
grant execute on function kp_private.member_role() to authenticated;
create policy read_team on public.team_members for select to authenticated
  using ((select kp_private.member_role())='owner'
    or (id=(select auth.uid()) and (select kp_private.member_role()) is not null));

-- Only a current owner can bind an existing Auth identity or change a teammate.
create function public.kp_add_member(member_email text, member_name text, member_role text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if kp_private.member_role() is distinct from 'owner'
      or member_role not in ('editor','viewer') then
    raise insufficient_privilege;
  end if;
  select id into strict target from auth.users
    where lower(email)=lower(btrim(member_email)) and deleted_at is null
    and (email_confirmed_at is not null or invited_at is not null);
  insert into public.team_members (id,email,name,role)
    values (target,lower(btrim(member_email)),btrim(member_name),member_role);
  return target;
end
$$;
create function public.kp_set_role(member_id uuid, member_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if kp_private.member_role() is distinct from 'owner'
      or member_role not in ('editor','viewer','disabled') then
    raise insufficient_privilege;
  end if;
  update public.team_members set role=member_role
    where id=member_id and role <> 'owner' and id <> auth.uid();
  if not found then raise no_data_found; end if;
end
$$;
revoke all on function public.kp_add_member(text,text,text), public.kp_set_role(uuid,text) from public,anon;
grant execute on function public.kp_add_member(text,text,text), public.kp_set_role(uuid,text) to authenticated;
commit;
