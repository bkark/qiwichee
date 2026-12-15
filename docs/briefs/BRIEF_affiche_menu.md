# CLAUDE CODE BRIEF — Affiche du concert + menu burger

> Même branche : `feat/concerts-credits`. **Aucun commit ni push automatique.**
> Validation fichier par fichier. Apostrophe typographique ’ dans tout texte français.
> À la fin : `npm run lint` (seules les 3 alertes anciennes doivent rester), `npm run build`.

---

## PARTIE A — L'affiche du concert

### Ce qui est déjà fait (par Bassim)
- Fichier image : `public/concerts/au-bon-coin-2026-12-17.jpg` (affiche de @pourpreu).
- Base : `cover_image_url = '/concerts/au-bon-coin-2026-12-17.jpg'`,
  `cover_credit = {"role":"illustration","name":"@pourpreu","url":"https://www.instagram.com/pourpreu/"}`,
  `cover_rights_confirmed = true`. Le RPC `get_concerts` rend déjà ces deux colonnes
  (et seulement si les droits sont confirmés — barrière DANS la base).

### A.1 `src/lib/modules/concerts/types.ts`
Ajouter au type `Concert` :
```ts
cover: { src: string; credit: { role: string; name: string; url: string | null } | null } | null
```

### A.2 `src/lib/modules/concerts/client.ts`
- Zod : `cover_image_url` reste `z.string().nullable()` ; `cover_credit` devient
  `z.object({ role: z.string(), name: z.string(), url: z.string().nullable().optional() }).nullable()`
  — ⚠️ si le JSON n'a pas cette forme, NE PAS faire échouer toute la section : utiliser
  `.catch(null)` sur ce champ seulement.
- `cover_image_url` accepté SEULEMENT s'il commence par `/` (fichier de `public/`) ou
  par `https://` — sinon `cover = null`. `credit.url` passe par `safeHttpsUrl`.

### A.3 `src/app/components/ConcertsSection.tsx`
- À VENIR : afficher l'affiche avec `next/image`, à gauche du texte en desktop
  (`sm:flex-row`), au-dessus en mobile. Largeur ~ 160 px desktop, 100 % (max 280 px)
  mobile. Proportions conservées (`object-contain`), coins `rounded-md`,
  `border border-border`.
- `alt` : `Affiche du concert ${concert.title}, ${date sans heure}` — une affiche porte
  du texte, l'alt doit dire ce qu'elle annonce.
- Sous l'image : `Illustration : <ExternalLink …>@pourpreu</ExternalLink>` en `text-xs
  text-muted`, même style de lien que les crédits de la bio (`showArrow={false}`,
  souligné). Le libellé du rôle vient de `credit.role` avec majuscule, comme BioSwitcher.
- PASSÉS : affiche en vignette ~ 64 px, sans crédit visible (le crédit reste dans le
  JSON-LD). `text-muted` seulement — AUCUNE `opacity-*` (règle déjà mémorisée).
- JSON-LD : ajouter `image: new URL(cover.src, artistUrl).href` si `cover` existe.
- Taille : `sizes="(min-width: 640px) 160px, 280px"`. Pas de `priority` (la section
  n'est pas l'image principale de la page).

---

## PARTIE B — Menu burger (mobile) + liens Concerts et Atelier

### Contrainte CARDINALE — la hauteur du header ne doit PAS changer
Trois valeurs sont couplées à la hauteur du header, sans lien dans le code :
`py-2` dans SiteNav · `scroll-mt-14` dans page.tsx · `HEADER_OFFSET = 56` dans
SongSwitcher. ⇒ **Le panneau mobile s'ouvre EN SUPERPOSITION** (`absolute`, sous le
header, `top-full`), il ne pousse rien. Le header garde exactement sa hauteur actuelle.
⛔ Pas de `flex-wrap` sur la liste, pas de seconde ligne.

### B.1 `src/components/AtelierGate.tsx` (modifié — 1 changement)
- Ajouter `id="atelier"` + `scroll-mt-14` sur l'élément racine de la section, pour que
  `/#atelier` arrive sur la section (même mécanique que `#about` et `#music`).
  Ne RIEN changer d'autre dans ce fichier.

### B.2 `src/app/components/SiteNav.tsx` (modifié)
- Liens, DANS L'ORDRE DE LA PAGE : **Concerts** (`/#concerts`) · **Atelier**
  (`/#atelier`) · **À propos** (`/#about`) · **Musique** (`/#music`) · **Contact** (`/contact`).
- Garder la règle existante : `<a>` pour les ancres (avec le
  `eslint-disable-next-line` déjà en place et son commentaire), `<Link>` pour /contact.
- `aria-label="Primary"` → `aria-label="Navigation principale"` (dette a11y connue).
- **Desktop (`sm:` et plus)** : liens en ligne comme aujourd'hui, bouton burger masqué.
- **Mobile (< `sm`)** : liens masqués, bouton ☰ à droite.
  - Le bouton : `type="button"`, ≥ 44 × 44 px, `aria-expanded`, `aria-controls`
    vers l'id du panneau, `aria-label` « Ouvrir le menu » / « Fermer le menu ».
    Icône SVG inline (3 traits → croix), `stroke="currentColor"`, aucun hex.
  - Le panneau : `absolute inset-x-0 top-full`, `bg-bg border-b border-border`,
    liens en colonne, chacun ≥ 44 px de haut.
  - Fermeture : clic sur un lien · touche `Escape` (rendre le focus au bouton) ·
    clic en dehors.
- Seule la partie burger est un composant client : extraire `MobileMenu.tsx`
  (`'use client'`) et garder `SiteNav` serveur si possible. La liste des liens est
  définie UNE fois et partagée par les deux (pas deux listes à tenir à jour).
- ⚠️ Les libellés restent en dur pour l'instant (comme tout le chrome) : les ajouter à
  `docs/audits/copy_inventory.md` (couche A).

---

## Vérifications (local `npm run dev`, puis preview Vercel)
- [ ] L'affiche apparaît dans « À venir », crédit « Illustration : @pourpreu » → Instagram.
- [ ] Mobile 360 px : ☰ visible, ouvre un panneau avec les 5 liens, chaque lien amène à
      SA section avec le titre visible sous le header (pas caché dessous).
- [ ] La hauteur du header est IDENTIQUE menu ouvert et fermé (le contenu ne saute pas).
- [ ] `Escape` ferme le menu et le focus revient sur ☰. Navigation au clavier (Tab) OK.
- [ ] Desktop : 5 liens en ligne, pas de ☰.
- [ ] Le carrousel ouvert par lien (`/?song=flatline#music`) atterrit toujours au bon
      endroit (HEADER_OFFSET non touché).
- [ ] Rich Results Test : `MusicEvent` avec `image`.
