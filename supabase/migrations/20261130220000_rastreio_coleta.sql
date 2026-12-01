-- ==========================================================
-- ACMRB — Item 15: rastreio da coleta (etapa "a caminho")
-- ----------------------------------------------------------
-- Rode no Supabase → SQL Editor DEPOIS de 20261021110000_coletas_agendamento.sql.
-- Pode ser rodado mais de uma vez.
--
-- A tabela coleta_solicitacoes já existia com o status
--   enviado → recebido → agendado → concluido | cancelado.
-- No site, o visitante acompanha em português:
--   Solicitada → Confirmada → A caminho → Concluída.
-- Este arquivo só acrescenta o status "a_caminho" (e a data
-- a_caminho_em). A RLS continua a mesma: o visitante só vê e
-- só cancela o próprio pedido; admin vê e altera tudo.
-- ==========================================================

begin;

alter table public.coleta_solicitacoes
  add column if not exists a_caminho_em timestamptz;

alter table public.coleta_solicitacoes
  drop constraint if exists coleta_solicitacoes_status_check;

alter table public.coleta_solicitacoes
  add constraint coleta_solicitacoes_status_check
  check (status in ('enviado', 'recebido', 'agendado', 'a_caminho', 'concluido', 'cancelado'));

-- Mesma trava de antes, agora preenchendo a_caminho_em
create or replace function public.coleta_sol_antes_salvar()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  admin boolean := current_user not in ('anon', 'authenticated') or public.is_active_admin();
begin
  if tg_op = 'INSERT' then
    if not admin then
      new.auth_user_id := auth.uid();
      new.status := 'enviado';
      new.data_agendada := null;
      new.janela_agendada := null;
    end if;
    return new;
  end if;

  -- UPDATE feito pelo visitante: só cancelar enquanto não concluído
  if not admin then
    if new.status is distinct from 'cancelado' or old.status in ('concluido', 'cancelado') then
      raise exception 'Você só pode cancelar um pedido em andamento.';
    end if;
    new := old;
    new.status := 'cancelado';
  end if;

  if new.status is distinct from old.status then
    case new.status
      when 'recebido' then new.recebido_em := coalesce(new.recebido_em, now());
      when 'agendado' then
        new.agendado_em := now();
        new.recebido_em := coalesce(new.recebido_em, now());
      when 'a_caminho' then
        new.a_caminho_em := coalesce(new.a_caminho_em, now());
        new.recebido_em := coalesce(new.recebido_em, now());
      when 'concluido' then new.concluido_em := now();
      when 'cancelado' then new.cancelado_em := now();
      else null;
    end case;
  end if;
  return new;
end;
$$;

commit;
