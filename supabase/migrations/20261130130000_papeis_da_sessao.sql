-- ==========================================================
-- ACMRB — Funções de papel da sessão (item 23)
-- ----------------------------------------------------------
-- Rode no Supabase → SQL Editor DEPOIS das migrations de papéis
-- (20261020180000_admins_papeis.sql) e de visitantes.
-- Pode ser rodado mais de uma vez. Não apaga dados e não trava
-- ninguém: o app autenticador obrigatório do painel é exigido no
-- site (cadastro guiado), não nesta regra do banco.
--
-- Devolve o papel da pessoa logada: 'deus', 'admin', 'visitante'
-- ou null (sem login). Útil para políticas e conferências.
-- ==========================================================

begin;

create or replace function public.papel_da_sessao()
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return null;
  end if;
  if exists (
    select 1 from public.admins
    where ativo = true and role = 'deus'
      and (auth_user_id = auth.uid() or lower(email) = lower(coalesce(auth.email(), '')))
  ) then
    return 'deus';
  end if;
  if exists (
    select 1 from public.admins
    where ativo = true
      and (auth_user_id = auth.uid() or lower(email) = lower(coalesce(auth.email(), '')))
  ) then
    return 'admin';
  end if;
  if exists (
    select 1 from public.visitantes
    where ativo = true and auth_user_id = auth.uid()
  ) then
    return 'visitante';
  end if;
  return null;
end;
$$;

revoke all on function public.papel_da_sessao() from public, anon;
grant execute on function public.papel_da_sessao() to authenticated, service_role;

-- Garante as funções já usadas pelas políticas (não altera a lógica)
create or replace function public.is_visitante()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.papel_da_sessao() = 'visitante';
$$;

revoke all on function public.is_visitante() from public, anon;
grant execute on function public.is_visitante() to authenticated, service_role;

commit;
