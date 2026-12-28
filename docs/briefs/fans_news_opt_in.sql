-- CONSENTEMENT E-MAIL DES FANS  (docs/briefs/fans_news_opt_in.sql)
-- À lancer AVANT de déployer le code. Rejouable.
-- NULL = pas d'accord donné ⇒ ni Mailchimp, ni e-mail d'annonce.
-- Une DATE plutôt qu'un booléen : il faut pouvoir prouver quand l'accord a été donné.
-- Aucun grant à ajouter : ceux de `fans` portent sur toute la table.
alter table public.fans add column if not exists news_opt_in_at timestamptz;
comment on column public.fans.news_opt_in_at is
  'Date de l''accord pour recevoir les e-mails d''annonce. NULL = pas d''accord.';

-- VÉRIFICATION :
select count(*) as fans, count(news_opt_in_at) as avec_accord from public.fans;
-- ATTENDU au 28/12/2026 : 4 fans, 0 avec accord.
