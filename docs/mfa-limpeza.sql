-- =============================================================================
-- Limpeza do autenticador (MFA / TOTP) — ACMRB
-- =============================================================================
-- Use só no SQL Editor do Supabase, quando o login do painel não reconhecer
-- o Google Authenticator e a tela do site não conseguir resolver sozinha.
--
-- NÃO rode os dois blocos de uma vez. Escolha o caso:
--   1) seguro: apaga SOMENTE cadastros inacabados (status = unverified)
--      de qualquer conta. Não remove o autenticador já confirmado.
--   2) opcional e mais forte: apaga TODOS os fatores de UMA conta, pelo
--      e-mail (você troca o placeholder). Isso remove o autenticador
--      atual: no próximo login o painel mostra um QR NOVO, e é preciso
--      cadastrar de novo no Google Authenticator do iPhone (apague a
--      conta antiga do app para não se confundir com dois códigos).
--
-- Não coloque e-mail real neste arquivo. Não rode isto em produção sem
-- ter certeza de qual bloco está executando. Depois de rodar, saia e
-- entre de novo no painel.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 0) CONSULTA — só olha, não apaga nada
--    Troque o e-mail placeholder e rode este SELECT para ver se a conta
--    tem mais de um autenticador (várias linhas "verified" = o código do
--    iPhone pode não bater com o cadastro antigo).
-- -----------------------------------------------------------------------------
-- select f.id, f.status, f.factor_type, f.friendly_name, f.created_at
-- from auth.mfa_factors as f
-- join auth.users as u on u.id = f.user_id
-- where lower(u.email) = lower('EMAIL-DA-CONTA-AQUI')
-- order by f.created_at;


-- -----------------------------------------------------------------------------
-- 1) SEGURO — só fatores ainda não confirmados (unverified)
--    Pode rodar sem trocar nada. Não mexe nos autenticadores já ativos.
-- -----------------------------------------------------------------------------
delete from auth.mfa_challenges
where factor_id in (
  select id from auth.mfa_factors where status = 'unverified'
);

delete from auth.mfa_factors
where status = 'unverified';


-- -----------------------------------------------------------------------------
-- 2) OPCIONAL — todos os fatores de UMA conta (incluindo o verificado)
--    Troque o e-mail placeholder antes de rodar.
--    Depois deste bloco, o autenticador antigo deixa de valer: no próximo
--    login cadastre de novo o Google Authenticator com o QR novo.
--    NÃO rode este bloco se o bloco 1 já resolveu o problema.
-- -----------------------------------------------------------------------------
-- delete from auth.mfa_challenges
-- where factor_id in (
--   select f.id
--   from auth.mfa_factors as f
--   join auth.users as u on u.id = f.user_id
--   where lower(u.email) = lower('EMAIL-DA-CONTA-AQUI')
-- );
--
-- delete from auth.mfa_factors
-- where user_id = (
--   select id from auth.users
--   where lower(email) = lower('EMAIL-DA-CONTA-AQUI')
-- );
