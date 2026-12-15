-- ÉTAPE 1 / 4 — LA TABLE `concerts`  (docs/briefs/concerts/etape1_table.sql)
-- Coller TOUT ce fichier dans une requête neuve du SQL Editor, puis Run.
-- Rejouable : crée la table, ou renomme l'ancienne `events` si elle existe.
-- RLS active, aucune policy, aucun grant : lecture publique UNIQUEMENT par la fonction (étape 2).

do $$
begin
  if to_regclass('public.events') is not null
     and to_regclass('public.concerts') is null
     and exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'events'
                   and column_name = 'venue_name') then
    alter table public.events rename to concerts;
    alter index if exists public.events_artist_starts_idx rename to concerts_artist_starts_idx;
    drop function if exists public.get_upcoming_events(text);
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
  lineup          jsonb not null default '[]'::jsonb,   -- [{"name":"remax707","url":"https://…"}]
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  timezone        text not null default 'Europe/Paris', -- fuseau du LIEU (Vercel tourne en UTC)
  venue_name      text,
  street_address  text,
  postal_code     text,
  city            text,
  price_label     text,                                 -- « Entrée libre », « 8 € »… null = rien affiché
  ticket_url      text,
  cover_image_url text,
  cover_credit    jsonb,
  cover_rights_confirmed boolean not null default false,
  rights_confirmed boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (artist_id, slug),
  check (type <> 'physical' or (venue_name is not null and city is not null)),
  check (ends_at is null or ends_at > starts_at),
  check (ticket_url is null or ticket_url ~ '^https://'),
  check (jsonb_typeof(lineup) = 'array')
);

create index if not exists concerts_artist_starts_idx on public.concerts (artist_id, starts_at);
alter table public.concerts enable row level security;

-- VÉRIFICATION (c'est ce résultat qui s'affiche) :
select to_regclass('public.concerts') as table_concerts,
       to_regclass('public.events')   as ancienne_table_events;
-- ATTENDU : table_concerts = concerts · ancienne_table_events = NULL
