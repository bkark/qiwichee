-- ÉTAPE 4 / 4 — LIEN DU SITE DE MAËLYS JIBIDAR  (docs/briefs/concerts/etape4_photographe.sql)
-- Coller TOUT ce fichier dans une requête neuve, puis Run.
-- Ajoute une clé `url` aux crédits existants des photos de la bio. Rejouable.
-- S'arrête et n'écrit RIEN si le nombre de blocs touchés n'est pas 7.

do $$
declare n int;
begin
  update public.bio_blocks b
  set credits = (
    select jsonb_agg(
             case when c->>'name' = 'Maëlys Jibidar'
                  then c || '{"url": "https://maelysjibidar.com/"}'::jsonb
                  else c end
             order by t.ord)
    from jsonb_array_elements(b.credits) with ordinality as t(c, ord)
  )
  where b.artist_id = (select id from public.artists where slug = 'qiwichee')
    and b.credits @> '[{"name": "Maëlys Jibidar"}]'::jsonb;

  get diagnostics n = row_count;
  if n <> 7 then
    raise exception 'Attendu 7 blocs, % trouvé(s). RIEN n''a été modifié.', n;
  end if;
end $$;

-- VÉRIFICATION :
select slug, credits from public.bio_blocks order by sort_order;
-- ATTENDU : 7 lignes, chaque crédit contient "url": "https://maelysjibidar.com/"
