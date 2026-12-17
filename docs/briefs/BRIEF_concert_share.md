# CLAUDE CODE BRIEF — Partage des concerts (moteur de partage générique)

> Branche : `feat/concert-share` (depuis `main` à jour). **Aucun commit ni push automatique.**
> Chaque écriture de fichier validée une par une. Apostrophe typographique ’ dans tout texte français.
> DEUX ÉTAPES, avec un commit de Bassim ENTRE les deux (A doit être vérifiée seule).
> À la fin de chaque étape : `git --no-pager diff HEAD`, `grep -rn "#[0-9a-fA-F]\{3,6\}" src/`
> (règle hex-clean), `npm run lint` (seules les 3 alertes anciennes), `npm run build`.

---

## 0. Ce que ça construit — et pourquoi ce découpage

Un bouton **« Partager »** sur chaque concert **À VENIR**, qui génère une carte image
(même famille visuelle que la carte des chansons) et la partage avec les trois étages de
repli existants (natif avec image → natif sans image → presse-papier + téléchargement).

★ « FACILE POUR LES PROCHAINS CONCERTS » SE JOUE À DEUX NIVEAUX :
1. **Données** : un concert inséré en base reçoit son bouton, sa carte et son lien
   AUTOMATIQUEMENT. Zéro ligne de code par concert. Aucun slug, texte ou visuel en dur.
2. **Code** : le module `share/` est aujourd'hui câblé sur `ShareableSong`. Le copier pour
   les concerts créerait DEUX moteurs (cache, repli, statut, geste iOS) qui divergeront —
   le motif refusé à chaque fois (owners/artists · songs.credits vs song_credits · id/slug).
   ⇒ On extrait un **moteur générique** (`ShareTarget`) et chaque type partageable devient
   un **« kind »** : un fichier dans `share/kinds/`. Demain : bio, Atelier, co-événement =
   un fichier de plus, rien d'autre ne bouge.

**ÉTAPE A** — refactor SANS changement visible : moteur générique + chansons migrées dessus.
**ÉTAPE B** — le kind `concert` + son bouton dans `ConcertsSection`.

⛔ Ne pas fusionner A et B : si le partage des chansons casse, il faut savoir que c'est A.

## 1. À LIRE AVANT D'ÉCRIRE (ne rien supposer)

- `src/lib/modules/share/*` (les 6 fichiers) — en particulier `useShareSong.ts` (cache LRU
  borné à 4, AbortError traité à part, pré-génération sur pointerdown) et `ShareCard.tsx`.
- `src/app/components/SongSwitcher.tsx` — `toShareableSong`, l'usage du hook et du bouton.
- `src/app/components/MusicSection.tsx` — d'où viennent `shareIdentity`, `shareLabels`,
  `shareDeepLink` (`NEXT_PUBLIC_SITE_ORIGIN`, `copy.shareDomain`, `PLATFORM_WORDMARK`).
- `src/app/components/ConcertsSection.tsx` + `src/lib/modules/concerts/{types,client}.ts`.
- `get_concerts` : `is_past = coalesce(ends_at, starts_at + 4 h) <= now()` ; `cover_*`
  sont NULL tant que `cover_rights_confirmed` est faux (barrière DANS la base).

---

## ÉTAPE A — Moteur générique, chansons migrées (aucun changement visible)

### A.1 Arborescence cible

```
src/lib/modules/share/
  types.ts           ← générique : ShareTarget, ShareIdentity, ShareDeepLinkConfig,
                       ShareUiLabels, ShareStatus, ShareButtonVariant
  useShare.ts        ← ex-useShareSong, généralisé (clé de cache = target.key)
  ShareButton.tsx    ← reçoit target + ariaLabel, plus de ShareableSong
  deepLink.ts        ← fillTemplate + buildDeepLink générique
  tokens.ts          ← INCHANGÉ
  labels.ts          ← libellés FR communs (TODO 3b → messages/fr.json)
  canvas/primitives.ts ← CARD_WIDTH/HEIGHT, PAD, CONTENT_X/W, loadImage,
                       roundedRectPath, wrapText, decorativePattern, drawPattern,
                       drawFooter, canvasToPng
  kinds/song.ts      ← ShareableSong, SongShareLabels, renderSongCard,
                       buildSongDeepLink, readSongDeepLink, songShareTarget
```
Supprimés : `ShareCard.tsx`, `useShareSong.ts` (leur contenu est DÉPLACÉ, pas réécrit).

### A.2 `share/types.ts`

```ts
/** Ce que le moteur sait partager. Il ne connaît NI les chansons NI les concerts. */
export interface ShareTarget {
  /** Clé de cache ET nom du fichier : `${kind}:${slug}` → "song:flatline".
   *  ★ Le préfixe rend impossible la collision chanson/concert de même slug. */
  key: string
  url: string
  shareTitle: string
  shareText: string
  /** Nom du PNG, sans extension. Le slug, comme aujourd'hui. */
  fileName: string
  /** Dessine la carte. scope = diapo/article d'origine, pour les tokens CSS. */
  render: (scope: Element | null) => Promise<Blob>
}

export interface ShareIdentity { name: string; domain: string; platformWordmark: string }

/** Où vit la page. Le kind décide des paramètres et du fragment. */
export interface ShareDeepLinkConfig { origin: string; path: string }

/** Chaînes communes à tous les kinds. Les chaînes propres à un kind vivent dans son fichier. */
export interface ShareUiLabels { action: string; pending: string; copied: string; failed: string }

export type ShareStatus = 'idle' | 'pending' | 'shared' | 'copied' | 'failed'
export type ShareButtonVariant = 'icon' | 'labelled'
```
⚠️ `ShareDeepLinkConfig.hash` disparaît du type commun : le fragment appartient au kind
(`music` pour les chansons, l'ancre de l'article pour les concerts).

### A.3 `share/useShare.ts`
Contenu de `useShareSong.ts` DÉPLACÉ, avec seulement ces changements :
- `useShare(): { activeKey, status, prepare(target, scope), share(target, scope) }` — plus
  d'options : identité, libellés et lien sont déjà DANS la target.
- Cache : `Map<string, Promise<Blob>>` indexé par `target.key`. `CACHE_LIMIT = 4` conservé.
- `blobFor` appelle `target.render(scope)` au lieu de `renderShareCard(...)`.
- Le fichier partagé : `new File([blob], `${target.fileName}.png`, …)`.
- Les trois étages de repli, l'AbortError, `STATUS_RESET_MS` : **à l'identique**.

### A.4 `share/ShareButton.tsx`
Props : `{ target: ShareTarget; ariaLabel: string; labels: ShareUiLabels; status; variant?;
onShare(target, scope); onPrepare(target, scope) }`.
- Le gabarit d'aria sort du bouton : c'est l'appelant qui fournit `ariaLabel` déjà rempli.
- `scope()` : `closest('[data-release], [data-share-scope]') ?? ref.current` — le
  `data-share-scope` servira à l'article de concert (étape B).
- Classes, SVG, `sr-only role="status"` : INCHANGÉS.

### A.5 `share/canvas/primitives.ts` + `share/kinds/song.ts`
- Déplacer VERBATIM depuis `ShareCard.tsx` : `hash32`, `decorativePattern` (avec son grand
  commentaire « LE MOTIF EST DÉCORATIF »), `loadImage`, `roundedRectPath`, `wrapText`.
- Extraire en fonctions, sans changer un pixel : `drawPattern(ctx, theme, seed, top, maxHeight)`
  (la boucle des barres + le plancher proportionnel `* 0.05`), `drawFooter(ctx, theme, identity)`,
  `canvasToPng(canvas)`. Exporter `CARD_WIDTH`, `CARD_HEIGHT`, `PAD`, `CONTENT_X = 120`,
  `CONTENT_W = 840`, `WAVE_BARS`, `WAVE_GAP`.
- `kinds/song.ts` : `ShareableSong` (inchangé), `SongShareLabels`
  (`actionAriaTemplate`, `shareTitleTemplate`, `shareTextTemplate`, `cardReleaseKicker`),
  `renderSongCard` (= ex-`renderShareCard`, mêmes constantes ART_SIZE 840 / WAVE_HEIGHT 60),
  `buildSongDeepLink`, `readSongDeepLink`, `SHARE_PARAM_*`, et :
  ```ts
  export function songShareTarget(
    song: ShareableSong, identity: ShareIdentity, labels: SongShareLabels,
    deepLink: ShareDeepLinkConfig,
  ): ShareTarget
  ```
  `buildSongDeepLink` garde le fragment `music` EN INTERNE (constante du kind).

### A.6 `share/labels.ts`
```ts
// TODO 3b — vers messages/fr.json quand next-intl sera câblé. UN SEUL endroit pour
// les deux sections, au lieu de deux copies dans MusicSection et ConcertsSection.
export const shareUiLabels: ShareUiLabels = { action: 'Partager', pending: 'Préparation…',
  copied: 'Lien copié', failed: 'Partage impossible' }
export const songShareLabels: SongShareLabels = { … valeurs ACTUELLES de MusicSection … }
export const concertShareLabels: ConcertShareLabels = { … étape B … }
```
`MusicSection` importe depuis là et perd son `const shareLabels`.

### A.7 `SongSwitcher.tsx` + `MusicSection.tsx`
- `useShareSong(...)` → `useShare()`. Construire la target avec `useMemo` par chanson
  partageable (`songShareTarget`), à côté de `shareableMap`.
- `activeSlug === song.slug` → `activeKey === target.key`.
- `MusicSection` : `shareDeepLink = { origin: process.env.NEXT_PUBLIC_SITE_ORIGIN!, path: '/' }`.
- `toShareableSong`, la hiérarchie de démarrage, `readSongDeepLink` : INCHANGÉS.

### A.8 Vérifications étape A (preview Vercel)
- [ ] **Le lien émis est IDENTIQUE** à avant, caractère pour caractère :
      `https://qiwichee.com/?release=<slug>&song=<slug>#music`.
      ★ Des liens circulent déjà sur WhatsApp — un changement de forme les casserait.
- [ ] Android : partage d'une chanson → la carte est identique à avant (comparer avec une
      carte déjà partagée : pochette, titre, ligne de contexte, motif, pied).
- [ ] Desktop Chrome Linux : clic → « Lien copié » + PNG téléchargé.
- [ ] Bouton toujours en `bottom-3 left-3`, icône seule.
- [ ] Console sans erreur.
→ **Bassim commite l'étape A** avant l'étape B.

---

## ÉTAPE B — Le kind « concert »

### B.1 `src/lib/modules/concerts/format.ts` (nouveau, pur, sans Supabase)
Sortir de `ConcertsSection.tsx` : `formatConcertDate(iso, timezone, showTime)`,
`formatAddress(place)`, et ajouter :
```ts
/** UNE fonction pour l'émetteur (lien partagé) ET le récepteur (id de l'article). */
export function concertAnchorId(slug: string): string { return `concert-${slug}` }
```
★ POURQUOI : section et carte doivent afficher la MÊME date. Deux formateurs = un jour
l'un oublie `timeZone` et la carte annonce 20:00 (learning : Vercel tourne en UTC).
`ConcertsSection` importe ces fonctions ; son rendu ne change pas.

### B.2 `share/kinds/concert.ts` (nouveau)

```ts
/** Vue-modèle SÉRIALISABLE : construite côté SERVEUR, passée en props au client.
 *  ★ Les libellés de date arrivent DÉJÀ FORMATÉS avec le fuseau du lieu : la carte ne
 *    formate rien, donc le fuseau du navigateur ne peut pas s'en mêler. */
export interface ShareableConcert {
  slug: string
  anchorId: string          // concertAnchorId(slug)
  title: string
  dateLabel: string         // « jeudi 17 décembre 2026 à 21:00 »
  venueLabel: string        // « Au Bon Coin, Paris »
  lineupNames: string[]     // ['remax707']
  posterUrl: string | null  // null ⇒ carte typographique
}

export interface ConcertShareLabels {
  actionAriaTemplate: string   // 'Partager le concert du {date}'
  cardKickerTemplate: string   // '{name} en concert'
  lineupPrefix: string         // 'avec'
  shareTitleTemplate: string   // '{name} en concert — {date}'
  shareTextTemplate: string    // '{name} en concert le {date}, {venue}.'
}

export function buildConcertDeepLink(c: ShareableConcert, cfg: ShareDeepLinkConfig): string
//   → `${origin}${path}#concert-<slug>`  (new URL(path, origin) + url.hash = anchorId)

export function renderConcertCard(input: {
  concert: ShareableConcert; identity: ShareIdentity; labels: ConcertShareLabels
  themeScope?: Element | null
}): Promise<Blob>

export function concertShareTarget(…): ShareTarget   // key = `concert:${slug}`
```

**Forme du lien : `https://qiwichee.com/#concert-au-bon-coin-2026-12-17`**
★ Ancre SEULE, sans `?concert=` : le slug serait écrit deux fois (même motif que id/slug).
★ L'article est rendu par le SERVEUR, présent dans le HTML initial ⇒ le navigateur défile
  tout seul. Contrairement au carrousel, AUCUN JavaScript de réception n'est nécessaire.
★ Le jour d'une page par concert (`/concerts/<slug>`, hors périmètre), seul
  `buildConcertDeepLink` change ; les anciens liens atterrissent toujours sur l'accueil.

### B.3 La carte concert (1080 × 1350, mêmes constantes que la carte chanson)

**Avec affiche** (`posterUrl` non null) :
| Élément | Police | Couleur | Position |
|---|---|---|---|
| Affiche | — | — | `object-contain` dans la boîte 840 × 700 en `CONTENT_X, PAD`, centrée horizontalement, coins 20. **Jamais recadrée** (une affiche porte du texte). |
| Kicker `{name} en concert` | body 600 28 px | `accent` | baseline = bas réel de l'affiche + 72 |
| Date (1ʳᵉ lettre en capitale) | display 700 54 px, 2 lignes max, interligne 64 | `text` | +60 |
| Lieu | body 400 30 px, 1 ligne | `textMuted` | +56 |
| `avec remax707` (omis si vide) | body 400 30 px, 1 ligne | `textMuted` | +44 |
| Motif | `drawPattern`, graine = slug du concert, max 60 | `accent` | ancré sous `cursorY + 24` (MÊME règle que la carte chanson) |
| Pied | `drawFooter` | — | inchangé |

**Sans affiche** : pas de boîte ; kicker à `PAD + 120`, date en display 700 **84 px**
(3 lignes max, interligne 96), motif autorisé jusqu'à **180 px**. Même pied.
★ Un concert sans affiche RESTE partageable — l'inverse des chansons : la valeur de la
  carte, ici, c'est la date et le lieu, qui sont du texte. (Une chanson sans pochette n'a rien
  à montrer.) Même règle de fond : un booléen PAR USAGE.
★ AFFICHE SUR LA CARTE : `cover_rights_confirmed` suffit (décision du 17/12, voir §4) —
  l'accord de l'illustrateur·rice vaut pour le site ET pour le partage depuis le site.
★ Le motif seedé par le slug garde la signature visuelle de la plateforme d'une carte à l'autre.
⚠️ Le budget vertical avec affiche + date sur 2 lignes doit laisser ≥ 16 px au motif — le
  vérifier sur la vraie affiche (ratio A, 1414 × 2000). Si ça ne tient pas, réduire la boîte
  d'affiche (700 → 660), JAMAIS le pied ni la taille de la date.

### B.4 `src/app/components/ConcertShareButton.tsx` (nouveau, `'use client'`)
- Props sérialisables : `{ concert: ShareableConcert; identity: ShareIdentity;
  deepLink: ShareDeepLinkConfig }`. Les libellés sont importés de `share/labels.ts`
  (une fonction ne traverse pas la frontière serveur → client : la target est construite ICI).
- `useShare()` + `useMemo(() => concertShareTarget(…))` + `<ShareButton variant="labelled">`.
  ★ Première utilisation de la variante `labelled` : dans une liste, le mot « Partager »
  visible est attendu (ce n'est pas un carrousel visuel). Cible ≥ 44 px déjà assurée.

### B.5 `ConcertsSection.tsx` (modifié)
- Nouvelle prop `shareDomain: string` (vient de page.tsx, même TODO `artists.domain` que
  MusicSection — ⛔ NE PAS dériver de `NEXT_PUBLIC_SITE_ORIGIN`, refusé le 13/09).
- Mapping `toShareableConcert(concert): ShareableConcert | null` — **SEUL point de couplage**
  concerts → share, dans ce fichier, comme `toShareableSong` dans SongSwitcher.
  Retourne `null` si `concert.isPast` ou `concert.type !== 'physical'` ou `!concert.place`.
- Chaque `<article>` reçoit : `id={concertAnchorId(concert.slug)}`, `data-share-scope`,
  `scroll-mt-14`, et un repère à l'arrivée : `target:ring-2 target:ring-accent
  target:ring-offset-4 target:ring-offset-bg rounded-md` (tokens uniquement).
  ★ Les articles PASSÉS gardent leur id : un lien reçu vers un concert devenu passé
  atterrit sur l'article grisé. Recevoir ≠ émettre (même asymétrie que les chansons).
- Bouton : à côté de « Billetterie », dans `<div className="mt-3 flex flex-wrap items-center gap-2">`.
  Affiché même s'il n'y a pas de billetterie.
- `page.tsx` : passer `shareDomain="qiwichee.com"` à `ConcertsSection`.
  ⚠️ Demander confirmation à Bassim AVANT d'écrire ce fichier.

### B.6 Copy inventory
Ajouter les 5 chaînes de `concertShareLabels` à `docs/audits/copy_inventory.md` (couche A).

### B.7 Vérifications étape B
**Préparer un concert à venir sans mentir sur la date** (SQL Editor) :
```sql
update public.concerts set ends_at = now() + interval '2 hours'
where slug = 'au-bon-coin-2026-12-17';
-- → is_past = false : il remonte dans « À venir », avec sa VRAIE date.
--   ⚠️ Visible aussi en production pendant le test (même base) : faire court.
-- APRÈS LE TEST :
update public.concerts set ends_at = null where slug = 'au-bon-coin-2026-12-17';
```
- [ ] Bouton « Partager » visible sur le concert à venir, absent des concerts passés.
- [ ] Android : la carte affiche **Jeudi 17 décembre 2026 à 21:00** (pas 20:00), l'affiche
      entière non recadrée, « avec remax707 », le lieu, le motif, le pied.
- [ ] Carte sans affiche : tester en local en forçant `posterUrl: null` (ne PAS toucher
      `cover_rights_confirmed` en base).
- [ ] Réception : ouvrir À LA MAIN `<URL de preview>/#concert-au-bon-coin-2026-12-17`
      → défilement sur l'article, sous le header, anneau d'accent visible.
      ⚠️ Rappel : un lien PARTAGÉ depuis la preview pointe vers la PRODUCTION.
- [ ] Remettre `ends_at = null` → le concert repasse dans « Concerts passés », sans bouton ;
      le lien `#concert-…` atterrit toujours sur lui (grisé).
- [ ] Partage chanson toujours OK (non-régression de A).
- [ ] Mobile 360 px : le bouton passe à la ligne proprement sous « Billetterie ».

## 3. Hors périmètre
Partage des concerts passés · page par concert + image Open Graph dédiée · événements de
partage (`feat/share-events`) · i18n · concerts `stream` / `cocreate` · déplacer « avec »,
« Billetterie », « À venir » (dette existante, audit de remédiation).

## 4. Contexte à reporter AVANT le merge
- Moteur de partage générique : `ShareTarget` + `useShare` + kinds dans `share/kinds/`.
  Ajouter un type partageable = un fichier kind + un mapping `toShareableX` dans sa section.
- Lien concert : `/#concert-<slug>` (ancre seule, `concertAnchorId` partagé émetteur/récepteur).
- Les libellés de date des cartes sont formatés côté SERVEUR, avec le fuseau du lieu.
- Concert sans affiche = carte typographique, toujours partageable (≠ chanson sans pochette).
- L'affiche n'apparaît sur la carte que si `cover_rights_confirmed` (déjà garanti par le RPC).
- ★ DÉCISION DE BASSIM (17/12) : `cover_rights_confirmed` couvre AUSSI la carte de partage.
  L'accord de l'illustrateur·rice est une condition PRÉALABLE à toute affiche : sans lui,
  l'artiste ne l'accepte pas pour illustrer le concert. Un seul accord = affichage sur le
  site + carte partagée. ⛔ Ne pas créer de `cover_share_confirmed` séparé.
  Accord de @pourpreu obtenu pour l'affiche du 17/12.
