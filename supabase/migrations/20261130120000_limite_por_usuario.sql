-- ==========================================================
-- ACMRB — Limite de uso também por conta logada (item 22)
-- ----------------------------------------------------------
-- Rode no Supabase → SQL Editor DEPOIS de
-- 20261027110000_seguranca_limites_auditoria.sql (cria rate_limit_hit).
-- Pode ser rodado mais de uma vez. Não apaga dados.
--
-- Reaproveita a tabela rate_limit_contadores. Acrescenta um gatilho
-- em pedidos de coleta e no envio de mensagens (chat e coleta), para
-- o limite valer mesmo se alguém pular a API do site.
-- Se a função rate_limit_hit não existir, este arquivo avisa e para.
-- ==========================================================

begin;

do $$
begin
  if to_regprocedure('public.rate_limit_hit(text,integer,integer)') is null then
    raise exception 'Falta a função rate_limit_hit. Rode antes a migration 20261027110000_seguranca_limites_auditoria.sql.';
  end if;
end $$;

create or replace function public.limite_acao_usuario(p_acao text, p_max integer, p_janela_seg integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  chave text;
begin
  if auth.uid() is null then
    return jsonb_build_object('permitido', true, 'restante_seg', 0);
  end if;
  chave := p_acao || ':uid:' || auth.uid()::text;
  return public.rate_limit_hit(chave, p_janela_seg, p_max);
end;
$$;

revoke all on function public.limite_acao_usuario(text, integer, integer) from public, anon, authenticated;
grant execute on function public.limite_acao_usuario(text, integer, integer) to service_role;

create or replace function public.impedir_excesso_escrita()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  res jsonb;
  acao text;
  maximo integer;
  janela integer;
  espera integer;
begin
  -- Contas do painel (respostas da equipe) têm limite mais folgado
  if exists (select 1 from public.admins where auth_user_id = auth.uid() and ativo = true)
     or exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.email(), '')) and ativo = true) then
    acao := 'mensagem-admin';
    maximo := 120;
    janela := 300;
  elsif tg_table_name = 'coleta_solicitacoes' then
    acao := 'coleta';
    maximo := 10;
    janela := 3600;
  else
    acao := 'mensagem';
    maximo := 40;
    janela := 300;
  end if;

  begin
    res := public.limite_acao_usuario(acao, maximo, janela);
  exception when others then
    return new; -- falha técnica não trava o uso
  end;

  if coalesce((res->>'permitido')::boolean, true) then
    return new;
  end if;

  espera := greatest(1, ceil(coalesce((res->>'restante_seg')::numeric, janela)));
  if espera < 60 then
    raise exception 'Muitas tentativas, tente de novo em % segundos.', espera
      using errcode = 'P0001';
  else
    raise exception 'Muitas tentativas, tente de novo em % minutos (% segundos).', ceil(espera / 60.0), espera
      using errcode = 'P0001';
  end if;
end;
$$;

drop trigger if exists trg_limite_coleta_solicitacoes on public.coleta_solicitacoes;
drop trigger if exists trg_limite_coleta_mensagens on public.coleta_mensagens;
drop trigger if exists trg_limite_chat_mensagens on public.chat_mensagens;

do $$
begin
  if to_regclass('public.coleta_solicitacoes') is not null then
    execute $t$
      create trigger trg_limite_coleta_solicitacoes
      before insert on public.coleta_solicitacoes
      for each row execute function public.impedir_excesso_escrita()
    $t$;
  end if;
  if to_regclass('public.coleta_mensagens') is not null then
    execute $t$
      create trigger trg_limite_coleta_mensagens
      before insert on public.coleta_mensagens
      for each row execute function public.impedir_excesso_escrita()
    $t$;
  end if;
  if to_regclass('public.chat_mensagens') is not null then
    execute $t$
      create trigger trg_limite_chat_mensagens
      before insert on public.chat_mensagens
      for each row execute function public.impedir_excesso_escrita()
    $t$;
  end if;
end $$;

commit;
