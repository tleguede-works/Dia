-- T-23 · Tâches planifiées (ADR-10, H.3) : pg_cron appelle du SQL ou une route /api/jobs/*.
-- L'adresse de l'application et le secret des routes vivent dans Vault (`app_url`, `jobs_secret`) ;
-- sans eux (base locale neuve), l'appel HTTP est ignoré au lieu d'échouer.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create function private.call_job(p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_url text; v_secret text;
begin
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'app_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'jobs_secret';
  if v_url is null or v_secret is null then return; end if;
  perform net.http_post(url := rtrim(v_url, '/') || p_path,
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_secret, 'Content-Type', 'application/json'),
    body := '{}'::jsonb);
end $$;
revoke all on function private.call_job(text) from public, anon, authenticated;

-- Horaires en UTC (H.10) ; le nom rend le planning idempotent.
select cron.schedule('freshness-daily', '0 6 * * *', 'select private.run_freshness()');
select cron.schedule('notifications-send', '* * * * *', $$select private.call_job('/api/jobs/notifications')$$);
select cron.schedule('rate-limit-purge', '15 * * * *', 'select private.purge_rate_limit()');
