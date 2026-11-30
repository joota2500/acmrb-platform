-- ==========================================================
-- ACMRB — Consentimento e perfil (item 24, LGPD)
-- ----------------------------------------------------------
-- Rode no Supabase → SQL Editor DEPOIS de
-- 20261021210000_visitantes_cadastro_corrige.sql (e das demais de
-- visitantes). Pode ser rodado mais de uma vez. Não apaga dados.
--
-- Acrescenta a data em que a pessoa aceitou a política de privacidade.
-- O gatilho de cadastro passa a gravar esse campo quando o site envia
-- aceite_privacidade / aceite_em nos metadados. CPF continua fora do
-- cadastro de visitante (não é obrigatório).
-- ==========================================================

begin;

alter table public.visitantes
  add column if not exists consentimento_em timestamptz;

comment on column public.visitantes.consentimento_em is
  'Data e hora em que a pessoa aceitou a política de privacidade no cadastro.';

create or replace function public.criar_perfil_visitante()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  nasc date;
  aceite timestamptz;
begin
  begin
    if exists (select 1 from public.admins where lower(email) = lower(new.email)) then
      return new;
    end if;
  exception when others then
    null;
  end;

  begin
    nasc := nullif(meta->>'data_nascimento', '')::date;
    if nasc <= date '1900-01-01' or nasc > current_date then
      nasc := null;
    end if;
  exception when others then
    nasc := null;
  end;

  begin
    if coalesce(meta->>'aceite_privacidade', '') in ('true', 't', '1') then
      begin
        aceite := nullif(meta->>'aceite_em', '')::timestamptz;
      exception when others then
        aceite := null;
      end;
      aceite := coalesce(aceite, now());
    else
      aceite := null;
    end if;
  end;

  begin
    insert into public.visitantes (auth_user_id, nome, email, telefone, cidade, data_nascimento, role, ativo, consentimento_em)
    values (
      new.id,
      coalesce(nullif(trim(meta->>'nome_completo'), ''), split_part(new.email, '@', 1)),
      lower(new.email),
      nullif(trim(meta->>'telefone'), ''),
      nullif(trim(meta->>'cidade'), ''),
      nasc,
      'visitante',
      true,
      aceite
    );
  exception
    when unique_violation then
      begin
        update public.visitantes
           set auth_user_id = new.id,
               updated_at = now(),
               consentimento_em = coalesce(public.visitantes.consentimento_em, aceite)
         where lower(email) = lower(new.email)
           and (auth_user_id is null or auth_user_id <> new.id);
      exception when others then
        raise warning 'criar_perfil_visitante: não vinculou % (%)', new.email, sqlerrm;
      end;
    when others then
      raise warning 'criar_perfil_visitante: perfil não criado para % (%)', new.email, sqlerrm;
  end;

  return new;
end;
$$;

drop trigger if exists ao_criar_usuario_visitante on auth.users;
create trigger ao_criar_usuario_visitante
after insert on auth.users
for each row execute function public.criar_perfil_visitante();

commit;
