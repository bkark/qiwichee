-- =============================================================================
-- docs/briefs/songs_youtube_switch.sql — BASCULE BANDCAMP → YOUTUBE (2026-12-15)
-- À lancer dans Supabase → SQL Editor, BLOC PAR BLOC.
--
-- ★ C'EST DE LA DONNÉE, PAS DU CODE : le site relit `songs` à chaque visite
--   (rendu dynamique). Effet IMMÉDIAT en production, sans déploiement.
-- ★ Les 9 vidéos ont été testées le 15/12 dans une page qui envoie un referrer,
--   comme EmbedPlayer.tsx (témoin Lullabies : OK).
-- ⚠️ Bandcamp ne disparaît pas : le lien d'achat vit dans releases.buy_url et
--   dans « Aussi sur → ». Seul le LECTEUR change.
-- =============================================================================


-- ── BLOC 1 — SAUVEGARDE des valeurs actuelles (les identifiants Bandcamp) ─────
create table if not exists public.songs_media_backup_20261215 as
select s.id, s.slug, s.title, s.media_provider, s.media_asset_id, s.media_type
from public.songs s
join public.artists a on a.id = s.artist_id
where a.slug = 'qiwichee';

select * from public.songs_media_backup_20261215 order by title;   -- ATTENDU : 9 lignes
-- ★ Table sans policy ni grant, invisible du site. À supprimer quand la
--   bascule aura tenu quelques semaines.
alter table public.songs_media_backup_20261215 enable row level security;


-- ── BLOC 2 — BASCULE (sauf Dilemma) ──────────────────────────────────────────
-- ★ Jointure sur le TITRE : on vérifie que les 7 titres matchent bien
--   (learning 36 : un UPDATE avec jointure qui ne matche rien n'est pas une erreur).
begin;

update public.songs s
set media_provider = 'youtube',
    media_asset_id = v.yt_id,
    media_type     = 'video'
from (values
  ('Flatline',            'gCU3tL6qV6U'),
  ('Espresso Martini',    'UIhnJJWmbOI'),
  ('Seek the Light',      'SDha81Vfk4o'),
  ('Talk to your friend', 'FIDAcA5pyYM'),
  ('At the seams',        'BPFahole-6E'),
  ('idwry',               'fGDgzYv5vpM'),
  ('Une dernière chose',  'F5lXggy_nrs')
) as v(title, yt_id)
where s.title = v.title
  and s.artist_id = (select id from public.artists where slug = 'qiwichee');
-- ATTENDU : UPDATE 7.  Autre chiffre ⇒ ROLLBACK; et me renvoyer le résultat.

select song_title, media_provider, media_asset_id, media_type
from public.get_songs('qiwichee', 'fr');

commit;   -- ou rollback;


-- ── BLOC 3 — DILEMMA (à part, SEULEMENT après accord de Qiwi Chee) ───────────
-- ⚠️ Vient du catalogue LEILANI : peut relever d'un autre accord (cf.
--   commentaire sur songs.rights_stream_confirmed). Techniquement OK au test.
-- update public.songs
-- set media_provider = 'youtube', media_asset_id = 'GVgiDnqE01I', media_type = 'video'
-- where title = 'Dilemma'
--   and artist_id = (select id from public.artists where slug = 'qiwichee');
-- ATTENDU : UPDATE 1


-- ── RETOUR EN ARRIÈRE (si besoin) ────────────────────────────────────────────
-- update public.songs s
-- set media_provider = b.media_provider,
--     media_asset_id = b.media_asset_id,
--     media_type     = b.media_type
-- from public.songs_media_backup_20261215 b
-- where s.id = b.id;
