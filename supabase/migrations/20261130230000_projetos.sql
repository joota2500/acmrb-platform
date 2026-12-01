-- ==========================================================
-- ACMRB — Item 16: projetos e campanhas
-- ----------------------------------------------------------
-- Rode no Supabase → SQL Editor DEPOIS de
-- 20261020180000_admins_papeis.sql (usa is_active_admin()).
-- Pode ser rodado mais de uma vez.
--
-- Cria a tabela public.projetos e o bucket "projetos".
-- Quem visita o site só lê o que está com status "publicado".
-- Quem é admin ativo (is_active_admin) cadastra, edita, oculta
-- e exclui. O visitante comum não escreve nada.
-- ==========================================================

begin;

create extension if not exists pgcrypto;

create table if not exists public.projetos (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  titulo text not null,
  descricao text not null default '',
  conteudo text,
  imagem_url text,
  status text not null default 'rascunho',
  meta text,
  data_inicio date,
  data_fim date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projetos drop constraint if exists projetos_status_check;
alter table public.projetos
  add constraint projetos_status_check
  check (status in ('rascunho', 'publicado', 'oculto'));

create unique index if not exists projetos_slug_unico on public.projetos (slug);

-- slug automático se vier vazio + data de alteração
create or replace function public.projetos_antes_salvar()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.slug is null or btrim(new.slug) = '' then
    new.slug := trim(both '-' from regexp_replace(lower(translate(new.titulo,
      'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
      'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN')), '[^a-z0-9]+', '-', 'g'));
    if new.slug is null or new.slug = '' then
      new.slug := left(new.id::text, 8);
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists projetos_antes_salvar on public.projetos;
create trigger projetos_antes_salvar
before insert or update on public.projetos
for each row execute function public.projetos_antes_salvar();

alter table public.projetos enable row level security;

drop policy if exists "projetos_publico_le" on public.projetos;
drop policy if exists "projetos_admin_le" on public.projetos;
drop policy if exists "projetos_admin_insere" on public.projetos;
drop policy if exists "projetos_admin_edita" on public.projetos;
drop policy if exists "projetos_admin_exclui" on public.projetos;

-- visitante (anon ou logado) só vê o que foi publicado
create policy "projetos_publico_le"
on public.projetos for select
using (status = 'publicado');

-- admin ativo vê tudo (rascunho, publicado e oculto)
create policy "projetos_admin_le"
on public.projetos for select to authenticated
using (public.is_active_admin());

create policy "projetos_admin_insere"
on public.projetos for insert to authenticated
with check (public.is_active_admin());

create policy "projetos_admin_edita"
on public.projetos for update to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

create policy "projetos_admin_exclui"
on public.projetos for delete to authenticated
using (public.is_active_admin());

grant select on public.projetos to anon, authenticated;
grant insert, update, delete on public.projetos to authenticated;

-- ---------- Storage: imagens dos projetos (leitura pública) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('projetos', 'projetos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "projetos_storage_publico_le" on storage.objects;
drop policy if exists "projetos_storage_admin_envia" on storage.objects;
drop policy if exists "projetos_storage_admin_edita" on storage.objects;
drop policy if exists "projetos_storage_admin_exclui" on storage.objects;

create policy "projetos_storage_publico_le"
on storage.objects for select
using (bucket_id = 'projetos');

create policy "projetos_storage_admin_envia"
on storage.objects for insert to authenticated
with check (bucket_id = 'projetos' and public.is_active_admin());

create policy "projetos_storage_admin_edita"
on storage.objects for update to authenticated
using (bucket_id = 'projetos' and public.is_active_admin())
with check (bucket_id = 'projetos' and public.is_active_admin());

create policy "projetos_storage_admin_exclui"
on storage.objects for delete to authenticated
using (bucket_id = 'projetos' and public.is_active_admin());

commit;
