-- ÉTAPE 2 / 4 — LA FONCTION DE LECTURE  (docs/briefs/concerts/etape2_fonction.sql)
-- Coller TOUT ce fichier dans une requête neuve, puis Run.
--
-- ★ LES CONCERTS PASSÉS RESTENT VISIBLES (décision du 15/12) : ils prouvent
--   l'activité scénique de l'artiste (dispositifs type GIVE ME FIVE! du réseau MAP,
--   programmateurs, moteurs de recherche). La fonction rend TOUT sauf 'draft' et
--   'cancelled', avec un indicateur is_past calculé ICI (horloge du serveur de base,
--   pas du navigateur). Le site les affiche grisés, sous « Concerts passés ».

drop function if exists public.get_upcoming_events(text);
drop function if exists public.get_upcoming_concerts(text);

create or replace function public.get_concerts(p_artist_slug text)
returns table (
  slug text, type text, status text, title text, description text, lineup jsonb,
  starts_at timestamptz, ends_at timestamptz, timezone text,
  venue_name text, street_address text, postal_code text, city text,
  price_label text, ticket_url text, cover_image_url text, cover_credit jsonb,
  is_past boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select c.slug, c.type, c.status, c.title, c.description, c.lineup,
         c.starts_at, c.ends_at, c.timezone,
         c.venue_name, c.street_address, c.postal_code, c.city,
         c.price_label, c.ticket_url,
         case when c.cover_rights_confirmed then c.cover_image_url end,
         case when c.cover_rights_confirmed then c.cover_credit    end,
         coalesce(c.ends_at, c.starts_at + interval '4 hours') <= now()
  from public.concerts c
  join public.artists a on a.id = c.artist_id
  where a.slug = p_artist_slug
    and c.status in ('announced','live','ended')
  order by c.starts_at;
$$;

revoke all on function public.get_concerts(text) from public;
grant execute on function public.get_concerts(text) to anon, authenticated;

-- VÉRIFICATION :
select count(*) as nb_concerts from public.get_concerts('qiwichee');
-- ATTENDU : 0 si l'étape 3 n'a jamais tourné, 1 si l'ancien script avait déjà inséré le concert.
