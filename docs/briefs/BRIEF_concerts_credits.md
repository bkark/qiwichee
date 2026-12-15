# CLAUDE CODE BRIEF — Concerts V1 + lien du photographe

> Branche : `feat/concerts-credits`. **Aucun commit ni push automatique.**
> Chaque écriture de fichier validée une par une. À la fin : `git --no-pager diff HEAD`,
> `grep -rn "#[0-9a-fA-F]\{3,6\}" src/` (règle hex-clean), `npm run build`.
> ⏰ **Échéance : en ligne mercredi 16/12 au soir** — le concert est jeudi 17/12 à 21 h.

---

## 0. Ce que ça construit

1. Une section **« Concerts »** sur la page d'accueil, qui lit la table `concerts`
   (créée par `docs/briefs/concerts_v1.sql`, déjà lancé par Bassim) via un nouveau
   client de module `concertsClient`. **La section disparaît d'elle-même** quand il
   n'y a aucun concert à venir.
2. Le **nom du photographe cliquable** dans les crédits de la bio, ouvrant son
   site dans un nouvel onglet.
3. Le texte caché de `ExternalLink` passé en français.

## 1. À LIRE AVANT D'ÉCRIRE (ne rien supposer)

- `src/lib/modules/catalogue/client.ts` et `types.ts` → **la forme à copier** (client
  qui lève, Zod sur le brut du RPC, mapping vers types métier, slug en paramètre).
- `src/app/components/MusicSection.tsx` → la forme d'une section serveur qui gère l'échec.
- `src/app/components/BioSwitcher.tsx`, `BioSection.tsx`, `ExternalLink.tsx`.
- `src/app/(public)/page.tsx` → ordre des sections, `scroll-mt-14`.
- `docs/briefs/concerts_v1.sql` → colonnes exactes du RPC `get_upcoming_concerts`.

## 2. Fichiers

### 2.1 `src/lib/modules/concerts/types.ts` (nouveau)
Types métier, pas la forme du RPC :
```ts
export interface LineupEntry { name: string; url: string | null }
export interface ConcertPlace {
  venueName: string; streetAddress: string | null
  postalCode: string | null; city: string
}
export interface UpcomingConcert {
  slug: string
  type: 'stream' | 'cocreate' | 'physical'
  status: 'announced' | 'live'
  title: string
  description: string | null
  lineup: LineupEntry[]
  startsAt: string      // ISO, tel que rendu par Postgres
  endsAt: string | null
  timezone: string      // ★ fuseau du LIEU — obligatoire au formatage
  place: ConcertPlace | null   // null si type ≠ physical
  priceLabel: string | null
  ticketUrl: string | null
  cover: { url: string; credit: unknown } | null
}
```

### 2.2 `src/lib/modules/concerts/client.ts` (nouveau)
`getUpcomingConcerts(artistSlug: string): Promise<UpcomingConcert[]>`
- Seul fichier du module qui importe `createClient` (contrat).
- Zod sur **chaque colonne** du RPC. Les URL (`ticket_url`, `lineup[].url`) :
  **`https://` uniquement** (`z.string().url().startsWith('https://')`) — `z.url()`
  seul accepte `javascript:`. Une URL invalide → `null`, pas d'échec de la section.
- **Le client LÈVE** en cas d'erreur RPC ou de schéma (comme `getSongs`).

### 2.3 `src/app/components/ConcertsSection.tsx` (nouveau, composant SERVEUR)
- Props : `artistSlug: string`. Appelle `getUpcomingConcerts`, `try/catch` → log
  `console.error('[ConcertsSection] …', err)` + `return null`. Liste vide → `return null`.
- Rend la `<section id="concerts" className="scroll-mt-14 border-t border-border py-8"
  aria-labelledby="concerts-heading">` **elle-même** (sinon un titre orphelin reste
  affiché quand la liste est vide). Titre `h2` : « Concerts ».
- Une entrée par événement, en `<article>` :
  - **Date** : `Intl.DateTimeFormat('fr-FR', { weekday:'long', day:'numeric',
    month:'long', hour:'2-digit', minute:'2-digit', timeZone: event.timezone })`.
    ⛔ **`timeZone` OBLIGATOIRE** : Vercel tourne en UTC, sans lui 21:00 s'affiche 20:00.
    Dans un `<time dateTime={startsAt}>`.
  - **Titre**, puis « avec remax707 » si `lineup` non vide (nom en `ExternalLink` si url).
  - **Lieu** : `venueName`, puis adresse + CP + ville. L'adresse est un `ExternalLink`
    vers `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(…)}`
    (aria-label : « Voir l'adresse sur une carte »).
  - `priceLabel` si présent. Bouton « Billetterie » (`ExternalLink`) si `ticketUrl`.
  - Pas d'affiche en V1 (`cover` reste non rendu — droits de l'illustratrice non confirmés).
- **JSON-LD `MusicEvent`** par événement physique, construit DEPUIS les données
  (jamais en dur) : `name`, `startDate`, `eventStatus: EventScheduled`,
  `eventAttendanceMode: OfflineEventAttendanceMode`, `location` (`Place` + `PostalAddress`
  avec `addressCountry: 'FR'`), `performer` (Qiwi Chee + lineup), `url` de l'artiste.
  `offers` seulement si `ticketUrl`.
- Styles : **tokens uniquement** (`text-text`, `text-muted`, `bg-surface`, `border-border`,
  `accent`). Cibles cliquables ≥ 44 px. Aucun hex.

### 2.4 `src/app/(public)/page.tsx` (modifié)
- Insérer `<ConcertsSection artistSlug="qiwichee" />` **entre le hero et `<AtelierGate>`**.
  Raison : une date à 48 h est l'information la plus urgente de la page, et la
  section est invisible le reste du temps. ⚠️ Décision à confirmer par Bassim
  avant d'écrire (alternative : juste après `AtelierGate`).
- Ne PAS ajouter de lien « Concerts » dans `SiteNav` en V1 (il pointerait dans le
  vide quand la section est masquée).

### 2.5 `src/app/components/BioSwitcher.tsx` + `BioSection.tsx` (modifiés)
- Crédit : `{ role: string; name: string; url?: string | null }`. Zod dans
  `BioSection` : `url` facultatif, `https://` uniquement, sinon ignoré.
- Rendu : si `url` → `{Role} : <ExternalLink href={url} showArrow={false}
  className="underline decoration-1 underline-offset-2 hover:text-accent">{name}</ExternalLink>`,
  sinon texte comme aujourd'hui. Garder le séparateur ` · ` (passer de `.join()` à un map
  de fragments).
- ⚠️ Ne PAS toucher au `Credit` du catalogue (chansons) : chantier crédits + SACEM à part.

### 2.6 `src/app/components/ExternalLink.tsx` (modifié)
- `(opens in a new tab)` → `(s'ouvre dans un nouvel onglet)`. Chaîne de chrome
  (couche A) : l'ajouter à `docs/audits/copy_inventory.md` comme les 117 autres.

## 3. Hors périmètre (ne pas faire)
RSVP, accès réservé à l'Atelier, page `/atelier/event/[slug]`, éditeur d'événements,
affiche, lien dans la nav, i18n, `event_access`, `owners`.

## 4. Vérifications en preview Vercel (URL `…-git-feat-concerts-credits-…`)
- [ ] La section affiche **jeudi 17 décembre à 21:00** (et pas 20:00 / 22:00).
- [ ] « avec remax707 » visible ; adresse cliquable → carte au bon endroit.
- [ ] Les 7 crédits photo : nom souligné, ouvre le site de Maëlys dans un nouvel onglet.
- [ ] Mobile 360 px : rien ne déborde.
- [ ] SQL Editor : `status = 'draft'` → section disparue au rechargement, puis remettre `announced`.
- [ ] Console navigateur : aucune erreur. Logs Vercel : aucun `[ConcertsSection]`.
- [ ] JSON-LD : tester l'URL de preview dans le *Rich Results Test* de Google.

## 5. Contexte à reporter dans `CONTEXT_FOR_AI_qiwichee_web.md` AVANT le merge
- `concerts` créée (version corrigée de event_engine.sql : artist_id, sans owners).
- `concertsClient` = 2ᵉ client de module.
- Learning : **tout formatage de date côté serveur passe un `timeZone` explicite**.
