-- =============================================================================
-- docs/briefs/concerts_v1.sql — CONCERTS V1 + LIEN DU PHOTOGRAPHE
-- (remplace events_v1.sql du même jour — NOM CORRIGÉ, voir ci-dessous)
-- Supabase → SQL Editor. UNE REQUÊTE NEUVE PAR BLOC. Chaque bloc est rejouable.
--
-- ★★ POURQUOI `concerts` ET PAS `events` :
--   DECISIONS.md réserve `events` depuis mai au JOURNAL D'ACTIVITÉ (logs d'écriture,
--   métriques RED, partages) et nomme `concerts` la table des concerts.
--   events_v1.sql avait pris `events` d'après event_engine.sql : collision de nom
--   avec la décision « events générique » en attente. Corrigé le 15/12.
--   ⇒ event_engine.sql devra être réécrit sur `concerts` avant d'être lancé.
--
-- ★ Reprise CORRIGÉE de la table d'event_engine.sql : artist_id NOT NULL, sans
--   `owners`/is_owner(), sans created_by (reviendra avec l'éditeur), slug unique
--   PAR ARTISTE, adresse + lineup + prix + billetterie.
-- ★ RLS ACTIVE, AUCUNE POLICY, AUCUN GRANT (motif moteur de copie). Lecture
--   publique UNIQUEMENT par le RPC. Écritures au SQL Editor tant qu'il n'y a pas
--   d'éditeur.
-- =============================================================================


-- ── BLOC 1 — TABLE (crée `concerts`, OU renomme `events` si l'ancien script a tourné)
do $$
begin
  if to_regclass('public.events') is not null
     and to_regclass('public.concerts') is null
     and exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'events'
                   and column_name = 'venue_name') then
    alter table public.events rename to concerts;
    alter index if exists public.events_artist_starts_idx rename to concerts_artist_starts_idx;
    alter table public.concerts rename constraint events_artist_slug_key to concerts_artist_slug_key;
    alter table public.concerts rename constraint events_physical_place  to concerts_physical_place;
    alter table public.concerts rename constraint events_ends_after      to concerts_ends_after;
    alter table public.concerts rename constraint events_ticket_https    to concerts_ticket_https;
    alter table public.concerts rename constraint events_lineup_array    to concerts_lineup_array;
    drop function if exists public.get_upcoming_concerts(text);
    raise notice 'Ancienne table events renommée en concerts.';
  end if;
end $$;

create table if not exists public.concerts (
  id              uuid primary key default gen_random_uuid(),
  artist_id       uuid not null references public.artists(id) on delete cascade,
  slug            text not null,
  type            text not null check (type in ('stream','cocreate','physical')),
  status          text not null default 'draft'
                  check (status in ('draft','announced','live','ended','cancelled')),
  title           text not null,
  description     text,
  -- Autres artistes à l'affiche : [{ "name": "remax707", "url": "https://…" }]
  lineup          jsonb not null default '[]'::jsonb,
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  -- ★ Le fuseau du LIEU, pas celui du serveur (Vercel tourne en UTC).
  timezone        text not null default 'Europe/Paris',
  venue_name      text,
  street_address  text,
  postal_code     text,
  city            text,
  -- Texte d'artiste libre (« Entrée libre », « 8 € »). NULL = rien affiché.
  price_label     text,
  ticket_url      text,
  -- Affiche : ne sort du RPC QUE si cover_rights_confirmed.
  cover_image_url text,
  cover_credit    jsonb,
  cover_rights_confirmed boolean not null default false,
  rights_confirmed boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint concerts_artist_slug_key unique (artist_id, slug),
  constraint concerts_physical_place  check (type <> 'physical'
                                             or (venue_name is not null and city is not null)),
  constraint concerts_ends_after      check (ends_at is null or ends_at > starts_at),
  -- ★ https uniquement : un lien `javascript:` en base deviendrait cliquable.
  constraint concerts_ticket_https    check (ticket_url is null or ticket_url ~ '^https://'),
  constraint concerts_lineup_array    check (jsonb_typeof(lineup) = 'array')
);

create index if not exists concerts_artist_starts_idx on public.concerts (artist_id, starts_at);
alter table public.concerts enable row level security;

select to_regclass('public.concerts') as concerts, to_regclass('public.events') as events;
-- ATTENDU : concerts = « concerts » · events = vide (NULL)


-- ── BLOC 2 — RPC DE LECTURE PUBLIQUE ─────────────────────────────────────────
-- ★ La fenêtre d'affichage est DANS LE RPC : un concert passé disparaît tout seul,
--   sans que personne pense à le dépublier. Repli de fin : début + 4 h.
-- ★ status 'draft' et 'cancelled' ne sortent jamais. Échec fermé.

create or replace function public.get_upcoming_concerts(p_artist_slug text)
returns table (
  slug           text,
  type           text,
  status         text,
  title          text,
  description    text,
  lineup         jsonb,
  starts_at      timestamptz,
  ends_at        timestamptz,
  timezone       text,
  venue_name     text,
  street_address text,
  postal_code    text,
  city           text,
  price_label    text,
  ticket_url     text,
  cover_image_url text,
  cover_credit   jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select e.slug, e.type, e.status, e.title, e.description, e.lineup,
         e.starts_at, e.ends_at, e.timezone,
         e.venue_name, e.street_address, e.postal_code, e.city,
         e.price_label, e.ticket_url,
         case when e.cover_rights_confirmed then e.cover_image_url end,
         case when e.cover_rights_confirmed then e.cover_credit    end
  from public.concerts e
  join public.artists a on a.id = e.artist_id
  where a.slug = p_artist_slug
    and e.status in ('announced','live')
    and coalesce(e.ends_at, e.starts_at + interval '4 hours') > now()
  order by e.starts_at;
$$;

revoke all on function public.get_upcoming_concerts(text) from public;
grant execute on function public.get_upcoming_concerts(text) to anon, authenticated;


-- ── BLOC 3 — LE CONCERT DU 17 DÉCEMBRE ───────────────────────────────────────
-- ⚠️ AVANT DE LANCER : remplacer les deux <…> ou les laisser à null.
--    price_label : texte exact voulu par Qiwi Chee, ou null.
--    lineup url  : lien de remax707 (Instagram ?), ou retirer la clé "url".
-- ★ L'heure s'écrit AVEC le fuseau : '2026-12-17 21:00 Europe/Paris'.
--   Sans fuseau, Postgres prend celui de la session (UTC) → affiché 22:00.

insert into public.concerts (
  artist_id, slug, type, status, title, lineup,
  starts_at, timezone,
  venue_name, street_address, postal_code, city,
  price_label, ticket_url
)
select a.id,
       'au-bon-coin-2026-12-17',
       'physical',
       'announced',
       'Qiwi Chee & remax707',
       '[{"name": "remax707"}]'::jsonb,          -- ← ajouter "url": "<…>" si on l'a
       timestamptz '2026-12-17 21:00:00 Europe/Paris',
       'Europe/Paris',
       'Au Bon Coin',
       '28 Rue Henri Barbusse',
       '93300',
       'Aubervilliers',
       null,                                      -- ← '<PRIX>' ou null
       null
from public.artists a
where a.slug = 'qiwichee'
on conflict (artist_id, slug) do nothing;   -- rejouable

-- VÉRIFICATIONS (doivent toutes répondre comme indiqué) :
select count(*) from public.get_upcoming_concerts('qiwichee');          -- 1
select starts_at at time zone 'Europe/Paris' from public.concerts;       -- 2026-12-17 21:00:00
select count(*) from public.get_upcoming_concerts('artiste-inconnu');   -- 0
-- Échec fermé : passer en draft doit le faire disparaître, puis on remet.
update public.concerts set status = 'draft'     where slug = 'au-bon-coin-2026-12-17';
select count(*) from public.get_upcoming_concerts('qiwichee');          -- 0
update public.concerts set status = 'announced' where slug = 'au-bon-coin-2026-12-17';


-- ── BLOC 4 — LIEN DU SITE DE MAËLYS JIBIDAR DANS LES CRÉDITS DE LA BIO ───────
-- ★ On AJOUTE une clé `url` aux crédits existants, on ne réécrit rien d'autre.
--   L'ordre des crédits est conservé (with ordinality).
-- ⚠️ Remplacer <URL_MAELYS> par l'adresse complète en https://.
-- ⚠️ À LANCER APRÈS le déploiement du code qui lit `url` — sinon sans effet
--    visible (Zod ignore la clé), mais sans danger non plus.

begin;

update public.bio_blocks b
set credits = (
  select jsonb_agg(
           case when c->>'name' = 'Maëlys Jibidar'
                then c || jsonb_build_object('url', '<URL_MAELYS>')
                else c end
           order by t.ord)
  from jsonb_array_elements(b.credits) with ordinality as t(c, ord)
)
where b.artist_id = (select id from public.artists where slug = 'qiwichee')
  and b.credits @> '[{"name": "Maëlys Jibidar"}]'::jsonb;
-- ATTENDU : UPDATE 7. Autre chiffre ⇒ ROLLBACK et me le dire.

select slug, credits from public.bio_blocks order by sort_order;

commit;   -- ou rollback; si le chiffre n'est pas 7
