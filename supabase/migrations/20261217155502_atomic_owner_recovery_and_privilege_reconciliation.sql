-- Reconcile the previously missed privilege-hardening migration. Idempotent
-- for installations that already applied it. No content is modified.
revoke truncate, references, trigger, maintain on all tables in schema public
  from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger, maintain on tables from anon, authenticated;
alter table app_private.admin_email_allowlist enable row level security;

-- Safety capture and restore are a single transaction. Lock the scoped tables
-- before reading them so concurrent content edits can't slip between backup and
-- restore. A failed restore rolls back the safety snapshot and every mutation.
create or replace function app_private.owner_restore_admin_snapshot(target_snapshot_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not (select app_private.is_owner()) then
    raise exception using errcode = '42501', message = 'Owner access required.';
  end if;

  lock table public.business_settings, public.business_hours,
    public.service_categories, public.services, public.gallery_images,
    public.coverage_areas in share row exclusive mode;

  insert into public.admin_snapshots (label, snapshot, created_by)
  values (
    'Safety backup before restore · ' || pg_catalog.to_char(now() at time zone 'Asia/Karachi', 'YYYY-MM-DD HH24:MI:SS'),
    pg_catalog.jsonb_build_object(
      'version', 1,
      'business_settings', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.business_settings t),
      'business_hours', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.business_hours t),
      'service_categories', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.service_categories t),
      'services', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.services t),
      'gallery_images', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.gallery_images t),
      'coverage_areas', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(t) order by t.id), '[]'::jsonb) from public.coverage_areas t)
    ),
    (select auth.uid())
  );

  perform app_private.restore_admin_snapshot(target_snapshot_id);
end;
$function$;

revoke all on function app_private.owner_restore_admin_snapshot(uuid) from public, anon, authenticated, service_role;
grant execute on function app_private.owner_restore_admin_snapshot(uuid) to authenticated;

notify pgrst, 'reload schema';
