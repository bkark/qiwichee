# CLAUDE CODE BRIEF — Concerts V1 + lien du photographe

> Branche : `feat/concerts-credits`. **Aucun commit ni push automatique.**
> Chaque écriture de fichier validée une par une. À la fin : `git --no-pager diff HEAD`,
> `grep -rn "#[0-9a-fA-F]\{3,6\}" src/` (règle hex-clean), `npm run build`.
> ⏰ **En ligne le 15/12 au soir** — le concert est jeudi 17/12 à 21 h.

---

## 0. Ce que ça construit

1. Une section **« Concerts »** sur la page d'accueil, en DEUX listes :
   - **À venir** — mises en avant, date en clair.
   - **Concerts passés** — GRISÉS, du plus récent au plus ancien, ILS NE DISPARAISSENT PAS.
   ★ POURQUOI : les concerts passés PROUVENT l'activité scénique de l'artiste
   (programmateurs, dispositifs d'accompagnement comme GIVE ME FIVE! du réseau MAP,
   moteurs de recherche). Un concert passé est une donnée, pas un déchet.
   La section entière n'est masquée que s'il n'existe AUCUN concert.
2. Le **nom du photographe cliquable** dans les crédits de la bio (nouvel onglet).
3. Le texte caché de `ExternalLink` passé en français.

Base de données : déjà faite par Bassim — `docs/briefs/concerts/etape1…4.sql`.
Fonction à lire : **`get_concerts(p_artist_slug)`**, qui rend aussi `is_past boolean`.

## 1. À LIRE AVANT D'ÉCRIRE (ne rien supposer)

- `src/lib/modules/catalogue/client.ts` et `types.ts` → **la forme à copier** (client
  qui lève, Zod sur le brut du RPC, mapping vers types métier, slug en paramètre).
- `src/app/components/MusicSection.tsx` → section serveur qui gère l'échec.
- `src/app/components/BioSwitcher.tsx`, `BioSection.tsx`, `ExternalLink.tsx`.
- `src/app/(public)/page.tsx` → ordre des sections, `scroll-mt-14`.
- `docs/briefs/concerts/etape2_fonction.sql` → colonnes EXACTES de `get_concerts`.

## 2. Fichiers

### 2.1 `src/lib/modules/concerts/types.ts` (nouveau)
```ts
export interface LineupEntry { name: string; url: string | null }
export interface ConcertPlace {
  venueName: string; streetAddress: string | null
  postalCode: string | null; city: string
}
export interface Concert {
  slug: string
  type: 'stream' | 'cocreate' | 'physical'
  status: 'announced' | 'live' | 'ended'
  title: string
  description: string | null
  lineup: LineupEntry[]
  startsAt: string
  endsAt: string | null
  timezone: string           // ★ fuseau du LIEU — obligatoire au formatage
  place: ConcertPlace | null // null si type ≠ physical
  priceLabel: string | null
  ticketUrl: string | null
  isPast: boolean            // ★ calculé par la BASE, jamais par le navigateur
}
export interface ConcertList { upcoming: Concert[]; past: Concert[] }
```

### 2.2 `src/lib/modules/concerts/client.ts` (nouveau)
`getConcerts(artistSlug: string): Promise<ConcertList>`
- Seul fichier du module qui importe `createClient` (contrat d'architecture).
- Zod sur chaque colonne du RPC. URL (`ticket_url`, `lineup[].url`) : **`https://`
  uniquement** — `z.url()` seul accepte `javascript:`. URL invalide → `null`.
- Sépare `upcoming` (ordre chronologique) et `past` (**ordre inverse**, plus récent en haut).
- **Le client LÈVE** en cas d'erreur (comme `getSongs`).

### 2.3 `src/app/components/ConcertsSection.tsx` (nouveau, composant SERVEUR)
- Props : `artistSlug: string`. `try/catch` → `console.error('[ConcertsSection] …')`
  + `return null`. Masquée seulement si `upcoming` ET `past` sont vides.
- Rend sa propre `<section id="concerts" className="scroll-mt-14 border-t border-border py-8"
  aria-labelledby="concerts-heading">`, `h2` « Concerts ».
- `h3` « À venir » (omis si vide) puis `h3` « Concerts passés » (omis si vide).
- Chaque concert en `<article>` :
  - **Date** : `Intl.DateTimeFormat('fr-FR', { weekday:'long', day:'numeric', month:'long',
    year:'numeric', hour:'2-digit', minute:'2-digit', timeZone: concert.timezone })`.
    ⛔ **`timeZone` OBLIGATOIRE** : Vercel tourne en UTC → sinon 21:00 devient 20:00.
    Dans un `<time dateTime={startsAt}>`. (Pour les passés, l'heure peut être omise.)
  - Titre, puis « avec remax707 » si `lineup` non vide (nom en `ExternalLink` si url).
  - Lieu : nom, puis adresse + CP + ville. Pour les À VENIR seulement, l'adresse est un
    `ExternalLink` vers `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(…)}`
    (aria-label « Voir l'adresse sur une carte »).
  - À VENIR seulement : `priceLabel` si présent, bouton « Billetterie » si `ticketUrl`.
  - **PASSÉS : grisés** → `text-muted` + `opacity-70`, pas de bouton, pas de lien carte.
    ⚠️ Contraste AA : vérifier que `opacity-70` sur `--text-muted` reste lisible
    (learning AA : le plafond est fixé par le token le plus faible).
- **JSON-LD `MusicEvent`** pour CHAQUE concert physique, à venir ET passé, construit
  DEPUIS les données : `name`, `startDate`, `eventStatus: EventScheduled`,
  `eventAttendanceMode: OfflineEventAttendanceMode`, `location` (`Place` +
  `PostalAddress`, `addressCountry: 'FR'`), `performer` (Qiwi Chee + lineup),
  `url` de l'artiste. `offers` seulement si `ticketUrl`.
  ★ C'est ce balisage qui rend l'historique lisible par les moteurs de recherche.
- Tokens uniquement. Cibles cliquables ≥ 44 px. Aucun hex.

### 2.4 `src/app/(public)/page.tsx` (modifié)
- `<ConcertsSection artistSlug="qiwichee" />` **entre le hero et `<AtelierGate>`**.
  ⚠️ Demander confirmation à Bassim AVANT d'écrire ce fichier.
- Pas de lien « Concerts » dans `SiteNav` en V1.

### 2.5 `BioSwitcher.tsx` + `BioSection.tsx` (modifiés)
- Crédit : `{ role: string; name: string; url?: string | null }`. Zod : `url` facultatif,
  `https://` uniquement, sinon ignoré.
- Si `url` → `{Role} : <ExternalLink href={url} showArrow={false}
  className="underline decoration-1 underline-offset-2 hover:text-accent">{name}</ExternalLink>`.
  Garder le séparateur ` · ` (map de fragments au lieu de `.join()`).
- ⚠️ Ne PAS toucher au `Credit` du catalogue (chansons).

### 2.6 `ExternalLink.tsx` (modifié)
- `(opens in a new tab)` → `(s'ouvre dans un nouvel onglet)`. L'ajouter à
  `docs/audits/copy_inventory.md` (couche A).

## 3. Hors périmètre
RSVP, accès Atelier, page par concert, éditeur, affiche, lien nav, i18n, `event_access`.

## 4. Vérifications en preview Vercel (`…-git-feat-concerts-credits-…`)
- [ ] « À venir » affiche **jeudi 17 décembre 2026 à 21:00** (pas 20:00 / 22:00).
- [ ] « avec remax707 » visible ; adresse cliquable → carte au bon endroit.
- [ ] Les 7 crédits photo : nom souligné → maelysjibidar.com dans un nouvel onglet.
- [ ] Mobile 360 px : rien ne déborde.
- [ ] TEST DU PASSÉ : au SQL Editor, `update public.concerts set starts_at = '2026-12-01 21:00 Europe/Paris' where slug = 'au-bon-coin-2026-12-17';`
      → le concert passe dans « Concerts passés », grisé. Puis REMETTRE
      `'2026-12-17 21:00 Europe/Paris'` et revérifier.
- [ ] Console navigateur sans erreur. Logs Vercel sans `[ConcertsSection]`.
- [ ] Rich Results Test de Google sur l'URL de preview : `MusicEvent` détecté.

## 5. Contexte à reporter AVANT le merge
- Table `concerts` + `get_concerts` (passés inclus, `is_past` côté base).
- `concertsClient` = 2ᵉ client de module.
- Learning : tout formatage de date côté serveur passe un `timeZone` explicite.
