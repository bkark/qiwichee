-- ÉTAPE 3 / 4 — LE CONCERT DU 17 DÉCEMBRE  (docs/briefs/concerts/etape3_concert.sql)
-- Coller TOUT ce fichier dans une requête neuve, puis Run.
-- Rejouable : s'il existe déjà, rien n'est ajouté en double.
-- L'heure s'écrit AVEC le fuseau, sinon Postgres prend UTC et affiche 22:00.

insert into public.concerts (
  artist_id, slug, type, status, title, lineup, starts_at, timezone,
  venue_name, street_address, postal_code, city
)
select a.id, 'au-bon-coin-2026-12-17', 'physical', 'announced',
       'Qiwi Chee & remax707',
       '[{"name": "remax707"}]'::jsonb,
       timestamptz '2026-12-17 21:00:00 Europe/Paris', 'Europe/Paris',
       'Au Bon Coin', '28 Rue Henri Barbusse', '93300', 'Aubervilliers'
from public.artists a
where a.slug = 'qiwichee'
on conflict (artist_id, slug) do nothing;

-- VÉRIFICATION :
select title,
       starts_at at time zone 'Europe/Paris' as heure_de_paris,
       venue_name, city, is_past
from public.get_concerts('qiwichee');
-- ATTENDU : 1 ligne · 2026-12-17 21:00:00 · Au Bon Coin · Aubervilliers · false
