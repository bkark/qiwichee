# Résonance — AI Context File
> Paste/upload this at the start of any new conversation to resume instantly.

**Last updated:** 2026-12-15 (soir) — **LA PAUSE MARCHE. LE BANC DE TEST MENTAIT. LE CONCERT EST EN LIGNE.**
Reprise après deux mois et demi sans session. (1) La bascule Bandcamp → YouTube faite
EN DONNÉE, sans une ligne de code : 9 chansons, pause en un appui sur mobile. (2) La
découverte qui l'a débloquée : l'erreur 153 venait de NOTRE méthode de test (onglet
direct = aucun referrer), pas des vidéos. (3) Section Concerts LIVRÉE (`d9d8fd5`) :
à venir + passés (les passés RESTENT — preuve d'activité scénique), affiche de
@pourpreu, JSON-LD MusicEvent, lien du photographe, menu burger mobile. Testé sur
téléphone en preview. (4) ⚠️ `~/sync_resonance.sh` a ÉCRASÉ le contexte fusionné par
l'ancienne copie (`71aa1f1`) — restauré depuis `7414f1f` (learning 57).
**Status:** qiwichee.com LIVE ✅ · **DOMAINE CANONIQUE ✅ (apex seul, 301 partout)** ·
Atelier ✅ · Magic links ✅ · Keepalive CRON ✅ · Release-switcher ✅ · BIO ✅ ·
CONTACT PRO ✅ · Champ tél. ✅ · SPF+DKIM+DMARC ✅ · Motif dessiné ✅ ·
NAV DANS LE LAYOUT ✅ · SHARE CARD ✅ · **OAC YOUTUBE ✅ (vérifié 30/09)** · **CARROUSEL SUR YOUTUBE ✅ (15/12, 9/9)** · **CONCERTS ✅** · **MENU MOBILE ✅** ·
**MOTEUR DE COPIE : schéma + RPC ✅ EN BASE — PAS ENCORE LU PAR LES PAGES** ·
Event-engine SQL ⛔ TOUJOURS UNRUN · **`events` générique vs dédié ⛔ TOUJOURS
NON TRANCHÉ — DEUX chantiers y ont buté le 30/09** ·
**iOS/WebKit ⛔ TOUJOURS PAS TESTÉ — 33 jours en production**
**Commits :** `d9d8fd5` (concerts + menu, 15/12) · bascule YouTube = données · `9dd06f3` (domaine canonique) · `dc955b6` + `1ede4b6` (share card) ·
`afd538d` (nav).
⚠️ SÉCURITÉ — ÉTAT AU 30/09 : **SMTP_PASSWORD TOURNÉ ✅** (OVH + Vercel + Supabase +
   `.env.local`, testé sur les deux chemins). RESTENT EXPOSÉS : **IP_HASH_SALT** et
   **CRON_SECRET** (rotation à faire ensemble, un seul redéploiement), et
   **le téléphone de Qiwi Chee est encore sur l'ancien mot de passe IMAP** — sa relève
   de `hello@` est en erreur, le canal pro est muet DE SON CÔTÉ.
⚠️ LEÇON DE RYTHME (13/09, toujours valable) : mettre le contexte à jour AVANT le
   merge, pas après. Le code commité sans le contexte est un code invisible.
**Next session goal (in order):** (1) **FINIR LA ROTATION** — téléphone, puis
IP_HASH_SALT + CRON_SECRET. (2) **RÉPARER `~/sync_resonance.sh`** — il
recopie le contexte dans le MAUVAIS sens (learning 57). Tant que ce n'est pas fait :
ne pas le lancer, ou vérifier `git show --stat HEAD` juste après. (3) **TRANCHER `events`** générique vs
tables dédiées — bloque la section Live, les KPI et l'analytique. (4) **FENÊTRE DE
MIGRATION `artists`** : `domain`, `pattern_path`, `palette`, `distributor` + table
`artist_platforms`. (5) **MENTIONS LÉGALES + CONFIDENTIALITÉ** — bloquent TOUTE mise
en avant, donc les deux prompts entiers. (6) 3b — extraire les 117 chaînes de chrome
(`docs/audits/copy_inventory.md`). (7) **TEST iOS**. (8) `docs/briefs/module_presence.md`,
puis les deux prompts corrigés. (9) étape 4 : les pages lisent le RPC + `releases.ts`
→ table. (10) next-intl / `[locale]`. (11) LADDER & SEASONS. (12) `fans` MULTI-TENANT.

---

## ☎️ CHAMP TÉLÉPHONE — LIVRÉ 2026-08-23

```
POURQUOI MAINTENANT ET PAS PLUS TARD : la table était quasi vide (1 ligne réelle).
  Un ALTER TABLE + un changement de signature de RPC sur une table vide coûtent zéro.
  Sur 500 lignes et un formulaire en production mis en avant, c'est une migration.
  ★ LA FENÊTRE DE GRATUITÉ EST UNE RESSOURCE QUI SE PÉRIME. C'est le seul item de la
    liste dont le coût AUGMENTAIT en attendant — d'où sa priorité sur des sujets
    objectivement plus importants (les mentions légales).

CHAÎNE COMPLÈTE, QUATRE COUCHES, MÊMES BORNES PARTOUT :
  colonne `phone text NULL` → RPC 8 params → route (Zod) → formulaire
  Forme validée : 6–32 caractères, ^[+0-9][0-9 ().-]*$ · vide → NULL
  ★ ON VALIDE LA FORME, PAS LE PLAN DE NUMÉROTATION. +213, +1, 06 12 34 56 78 sont
    tous légitimes (parcours franco-algérien-américain, fans aux USA). Un regex strict
    rejetterait de vrais programmateurs — et UN PROGRAMMATEUR REJETÉ NE RÉESSAIE PAS,
    IL RENONCE. Même logique que le BCP-47 de `locale` : la forme, jamais la liste.
  ★ SI LES BORNES DIVERGENT ENTRE LES COUCHES, le visiteur voit « tout est bon » et le
    serveur refuse quand même. Elles sont identiques caractère pour caractère, à vérifier
    à chaque modification de l'une des trois.

★★ `drop function` EMPORTE LES GRANTS. C'EST LE VRAI RISQUE.
  Changer la signature d'un RPC impose un `drop` + `create` (voir ci-dessous). Le drop
  supprime l'ACL avec la fonction. Sans `revoke`/`grant execute to anon, authenticated`
  DANS LA MÊME TRANSACTION, le formulaire renvoie 403 au premier envoi suivant — et
  seulement à ce moment-là, donc potentiellement des heures après la migration.
  (Télécom : on ne remplace pas une interface sans remettre ses ACL dans le même commit.)

★★ PARAMÈTRE OPTIONNEL EN DERNIER ⇒ RÉTRO-COMPATIBILITÉ ⇒ PAS DE FENÊTRE CASSÉE.
  Postgres interdit un paramètre sans défaut après des paramètres avec défaut, donc
  `p_phone text default null` DEVAIT aller en dernier. Cette contrainte est un cadeau :
  PostgREST appelle par ARGUMENTS NOMMÉS, donc l'ancienne route (6 arguments, aucun
  `p_phone`) reste parfaitement valide contre la nouvelle fonction.
  ⇒ La base a migré à 23 h, la route à 1 h, le formulaire à 2 h. À AUCUN MOMENT la
    production n'a été cassée. VÉRIFIÉ par un appel à 6 arguments nommés, pas supposé.
  ★ GÉNÉRALISABLE : toute évolution de RPC doit viser cette propriété. Ajouter en fin
    de signature avec un défaut = déploiement en deux temps possible. Insérer au milieu
    ou changer un type = big-bang obligatoire.

★ `create or replace` NE REMPLACE QUE SI LA SIGNATURE EST IDENTIQUE.
  Ajouter un paramètre crée une SURCHARGE, et PostgREST ne sait plus laquelle appeler.
  → `drop function public.submit_contact_message(text,text,text,text,text,text,text);`
    avec les types EXACTS relevés dans pg_proc, jamais devinés.

★ LIRE LA RUNNING-CONFIG, PAS LE FICHIER DU REPO.
  La signature et le corps ont été relevés dans pg_proc AVANT d'éditer :
    select p.oid::regprocedure, pg_get_function_identity_arguments(p.oid),
           pg_get_functiondef(p.oid)
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname='public' and p.proname='submit_contact_message';
  `pg_get_functiondef` rend le corps RÉEL. docs/briefs/*.sql est l'INTENTION.
  (Corollaire de « committé ≠ appliqué ».) Vérification qui compte : UNE SEULE LIGNE.
  Deux lignes = surcharge déjà présente, tout le plan change.

★ UNE BARRIÈRE NE SE PROUVE QUE PAR UN REFUS.
  Trois tests, dont DEUX devaient échouer : rétro-compat (ok), numéro valide (ok),
  `appelle-moi` → {"ok":false,"reason":"invalid_phone"}. Puis LECTURE DE LA TABLE :
  la ligne refusée est ABSENTE. Une validation qui retourne false mais écrit quand même
  est pire que pas de validation — elle a l'air de marcher.
  ★ Le retour du RPC dit ce qu'il PRÉTEND avoir fait ; la table dit ce qui s'est passé.

★ NULLIF EST INDISPENSABLE DES DEUX CÔTÉS.
  Un champ HTML non rempli poste `''`, pas `undefined`/null. Sans conversion on stocke
  des chaînes vides : ni absentes ni présentes, et chaque requête future doit tester les
  deux cas. Route : `p_phone: phone || null`. RPC : `nullif(btrim(...), '')`.
  On ne s'appuie pas sur le filet de l'autre couche. VÉRIFIÉ : envoi sans téléphone → null.

★ CÔTÉ FORMULAIRE, TROIS DÉCISIONS ET UN PIÈGE :
  1. « (facultatif) » est DANS LE LIBELLÉ, pas dans le style. Un astérisque ou un gris
     plus clair n'est PAS lu par un lecteur d'écran : l'information disparaîtrait pour
     ceux qui en ont le plus besoin.
  2. L'indication suit le motif du champ MESSAGE (toujours visible, devient rouge et
     affiche l'erreur), pas celui du champ EMAIL (<p> rendu seulement en cas de faute).
     Ce qu'un visiteur doit savoir EN PREMIER, c'est qu'il peut laisser vide.
     ⇒ `aria-describedby` INCONDITIONNEL, jamais un ternaire.
  3. `type="tel"` + `inputMode="tel"` : pavé numérique sur mobile. `type="tel"` ne valide
     RIEN côté navigateur (contrairement à `type="email"`) — voulu, la forme est à nous.
  ⚠️ PIÈGE : les quatre champs existants sont obligatoires, donc TOUTES les vérifications
     de validate() sont inconditionnelles. Copier ce motif rend le téléphone OBLIGATOIRE
     — l'inverse exact de la demande — ET `tsc` PASSE AU VERT. La vérification doit être
     conditionnelle : `if (p.length > 0 && (...))`.

VÉRIFIÉ EN PRODUCTION (2026-08-23) depuis DEUX RÉSEAUX (laptop + téléphone) :
  vide → null en base · numéro → stocké · invalide → erreur sous le champ + focus ·
  mail reçu sur hello@ avec la ligne `Tél.` (— si absent : jamais de ligne muette).
  ★ Un tiret cadratin explicite vaut mieux qu'une ligne absente : « demandé, non fourni »
    au lieu de « est-ce que le champ est cassé ? ».

⚠️ CONSÉQUENCE RGPD IMMÉDIATE : un numéro de téléphone est une donnée personnelle.
  La politique de confidentialité (déjà bloquante) doit maintenant couvrir AUSSI ce champ,
  même rétention 24 mois. Commentaire posé sur la colonne en base — le drapeau vit à côté
  de la donnée, pas seulement dans un document qui n'existe pas encore.
```

---

## 📮 CANAL DE CONTACT PRO — LIVRÉ 2026-08-22

```
POURQUOI : deux publics, deux besoins. Le fan veut appartenir (Atelier, déjà fait).
  Le PRO (programmateur, presse, collab) veut joindre l'artiste SANS COMPTE.
  ⛔ PAS de canal fan→artiste ouvert : charge de modération quotidienne, et ça double
     l'Atelier. Le canal pro était le seul manquant. UNE seule adresse, pas trois.

★ ARCHITECTURE : STORE-AND-FORWARD, PAS CUT-THROUGH.
  1. Valider (Zod + honeypot)  2. PERSISTER (RPC)  3. Répondre  4. Notifier via after()
  Un formulaire qui appelle SMTP directement est du cut-through : le lien tombe, la trame
  est perdue, PERSONNE ne le sait. L'expéditeur voit « merci », l'artiste ne reçoit rien.
  C'est le pire mode de panne : il ne plante pas, il PERD EN SILENCE.
  (Corollaire maison : les données d'abord dans Supabase, les fournisseurs ensuite.)

SCHÉMA (docs/briefs/contact_messages.sql — ✅ LANCÉ ET VÉRIFIÉ) :
  contact_messages  artist_id (NOT NULL, FK → artists) · sender_name · sender_email ·
                    phone (2026-08-23, nullable) ·
                    subject ('concert'|'presse'|'collaboration'|'autre') · message ·
                    locale · status ('new'|'read'|'replied'|'archived') · handled_at ·
                    ip_hash · created_at
  submit_contact_message(slug, name, email, subject, message, locale, ip_hash, phone)
    security definer · returns jsonb · execute → anon + authenticated
  ⚠️ 8 PARAMÈTRES depuis le 2026-08-23. `p_phone` en DERNIER, default null.

★ IL NE LÈVE PAS D'EXCEPTION, IL RETOURNE UN VERDICT {ok, reason}.
  Une exception dans un security definer ressort par PostgREST en erreur Postgres brute :
  illisible côté route, et ça fuite l'implémentation. Un jsonb se mappe sur un code HTTP.

★ RATE-LIMIT DANS LE RPC : 3/h par ip_hash, 30/h par artiste.
  VÉRIFIÉ PAR UN REFUS. Le chemin heureux seul ne prouve PAS que la barrière existe.
  ⚠️ ip_hash est un PARAMÈTRE de l'appelant : un attaquant qui appelle le RPC directement
     peut le varier et contourner le plafond IP. Le plafond PAR ARTISTE est le vrai filet.
  ⚠️ 3/h est probablement TROP STRICT pour du booking (un festival = plusieurs personnes
     derrière une même IP). À rediscuter.
  ★ Le plafond se DÉRIVE de la table (count sur la dernière heure) : supprimer des lignes
    de test libère le quota immédiatement. Même principe que les badges dérivés.

★ RLS ACTIVE, AUCUNE POLICY = DENY-ALL, ET C'EST DÉLIBÉRÉ.
  LE LIEN COMPTE↔ARTISTE N'EXISTE PAS : `artists` porte id/slug/name, rien qui rattache
  un compte auth. L'écrire aujourd'hui = inventer ce lien dans une clause WHERE, le pire
  endroit pour le définir. Lecture via dashboard (service role) en attendant.
  → MÊME FAMILLE QUE `owners` vs `artists`. À trancher ensemble.

★ ip_hash : SHA-256 AVEC SEL (IP_HASH_SALT), jamais l'IP en clair.
  Le sel ne se fait PAS tourner : le changer rend les anciens hashs INCOMPARABLES.
  Il se documente, il ne se gère pas.

FICHIERS :
  src/lib/mailService.ts              abstraction fournisseur (OVH aujourd'hui, Brevo demain)
  src/app/api/contact/route.ts        runtime='nodejs' + dynamic='force-dynamic'
  src/app/contact/page.tsx            mailto visible + JSON-LD ContactPoint
  src/app/components/ContactForm.tsx  validation par champ, copie en objet plat
  src/app/components/SiteFooter.tsx   dans le LAYOUT → présent partout

★ FROM = LA BOÎTE AUTHENTIFIÉE, TOUJOURS. REPLY-TO = L'EXPÉDITEUR RÉEL.
★ 587 = STARTTLS ⇒ secure:false + requireTLS:true. secure:true est pour le 465.
★ TIMEOUTS 10 s MALGRÉ UN PLAFOND VERCEL À 300 s : « NE PAS PENDRE », pas « ne pas être coupé ».
★ after() DÉPLACE LA LATENCE, IL NE GARANTIT PAS LA LIVRAISON. D'où le log avec l'id.
★ LE HONEYPOT EST VÉRIFIÉ CÔTÉ SERVEUR (celui d'AtelierGate est CLIENT-ONLY).
  Si le seul champ en faute est `website` → 200 « envoyé » SANS RIEN ÉCRIRE.
  ⚠️ AtelierGate combine sr-only ET aria-hidden — CONTRADICTOIRE. À corriger.
★ UN CRAWLER NE REMPLIT PAS DE FORMULAIRE → mailto visible + ContactPoint JSON-LD.
  ⚠️ page.tsx SURCHARGE alternates.canonical. VÉRIFIER CE PIÈGE SUR CHAQUE NOUVELLE PAGE.

⛔ BLOQUANT AVANT TOUTE MISE EN AVANT (pas avant le code) :
  MENTIONS LÉGALES (LCEN — obligatoires sur tout site public, et SUBSTANTIELLES dès la
  SASU) · POLITIQUE DE CONFIDENTIALITÉ liée sous le bouton d'envoi, RÉTENTION 24 MOIS,
  COUVRANT LE TÉLÉPHONE. Pas de cron de purge : on n'automatise pas la suppression de
  lignes qui n'existent pas. Le footer ne porte AUCUN lien légal aujourd'hui.

⛔ ET : `hello@` DOIT ÊTRE RELEVÉ SUR LE TÉLÉPHONE DE QIWI CHEE (IMAP pro2.mail.ovh.net,
  993 SSL, notifications actives). Un formulaire qui classe dans une boîte que personne
  n'ouvre RECONSTRUIT LE SILENCE, en plus cher. Bassim relève aussi.

À FAIRE (décidé, non fait) :
  · NAV ABSENTE SUR /contact → cul-de-sac. Palliatif : lien « ← Qiwi Chee ».
    LA VRAIE CORRECTION est de remonter la nav dans le LAYOUT, #music → /#music.
    ⚠️ À faire AVEC le bilingue : le sélecteur de langue vit dans la nav.
  · ORDRE DES CHAMPS : le téléphone est entre Email et Objet, ce qui repousse le message.
    Cohérent (coordonnées ensemble, même ordre que le mail) mais si le formulaire paraît
    long sur mobile, c'est CE champ qu'on descend sous Objet. Noté, pas urgent.
  · AUTOFILL : Chrome remplit le nom, pas l'email. TESTÉ : profil Chrome, PAS notre code.
    NE PAS Y REPASSER DE TEMPS.
```

---

## 🌍 BILINGUE — DÉCISIONS PRISES 2026-08-22 (implémentation à venir)

```
CONTEXTE : Qiwi Chee a demandé une version anglaise — elle a des fans aux USA.
Trilingue possible (arabe) vu le parcours franco-algérien-américain.

★ RÈGLE QUI DÉCIDE TOUT : AJOUTER UNE LANGUE DOIT ÊTRE DES LIGNES, PAS UNE MIGRATION.
  Ça DISQUALIFIE le pattern colonnes (title_fr, title_en) : il marche à deux langues,
  coûte un ALTER TABLE + un déploiement à la troisième.

1. CONTENU SORTANT (bio_blocks) → TABLE DE TRADUCTIONS, une ligne par (bloc, langue).
2. SAISIE ENTRANTE (contact_messages) → COLONNE `locale`. Un message a UNE langue.
   ★ Les deux se ressemblent et sont OPPOSÉS.
3. PAS de check (locale in ('fr','en')) : on valide la FORME (regex BCP-47), pas la liste.
   ★ MÊME RÈGLE APPLIQUÉE AU TÉLÉPHONE le 2026-08-23. C'est devenu un motif maison :
     valider la forme, jamais l'énumération, dès qu'un domaine peut s'élargir.
4. URLS PAR LANGUE : FR à la racine (URLs actuelles INCHANGÉES), EN sous /en, + hreflang.
   ★ UNE BASCULE PAR COOKIE SEULE NE DONNE QU'UNE URL : l'anglaise N'EXISTE PAS dans les
     résultats de recherche. Traduire sans URL distincte ne rend PAS l'artiste trouvable
     aux USA — c'était tout l'objet de la demande.
5. FORME DE LA COPIE, DÉJÀ APPLIQUÉE dans ContactForm/SiteFooter : un seul objet plat en
   haut du composant, clés anglaises, valeurs françaises → se déplace dans fr.json par
   copier-coller. ★ Les 3 clés du téléphone respectent déjà cette forme.

⚠️ NON VÉRIFIÉ : next-intl passe par le middleware, et Next 16 affiche déjà l'avertissement
   middleware→proxy. À vérifier AU MOMENT de l'installer, pas à supposer.
⚠️ SI ARABE UN JOUR : problème de LAYOUT RTL, pas de traduction. Ne jamais coder
   « flèche suivante = à droite » en dur.
```

---
## 🖍️ MOTIF DESSINÉ — LIVRÉ 2026-08-26

```
CE QUE C'EST : le gribouillage de Qiwi Chee (cœurs, étoiles, éclairs, « QC ») en fond de
  tout le site. Elle l'a dessiné en bleu sur blanc, déjà en tuile sans couture — VÉRIFIÉ :
  continuité des bords 0,90 / 0,92, composite 2×2 propre.

★★ L'ASSET PORTE LA FORME, LES TOKENS PORTENT LA COULEUR.
  Livré comme MASQUE : le canal alpha seul, zéro couleur dans le fichier. CSS peint un
  dégradé de tokens À TRAVERS le masque (`mask-image`).
  ⇒ 29,7 Ko au lieu de 168 Ko · hex-clean respecté · palette libre.
  ⇒ Le passage de prune à SON bleu a coûté deux tokens et une ligne.
  ⛔ NE JAMAIS livrer un raster coloré : ça gèle la palette du jour dans un binaire, et ça
     se découvre au premier changement de thème.

★ « PILOTÉ PAR LES TOKENS » ≠ « DOIT RÉUTILISER LES TOKENS D'ACCENT ».
  Première version branchée sur --accent/--accent-bright : le dessin est ressorti en prune.
  La règle hex-clean dit que la couleur vit dans `:root`, elle ne dit RIEN sur QUEL token.
  D'où `--pattern-ink-a/-b` : SON encre, dans `:root`, indépendante de la palette.
  ★ `pattern_follows_release` = FALSE par défaut. Le motif est l'écriture de l'artiste,
    pas un élément de thème. Le recolorer écrase un choix qu'elle a déjà fait.

★★ LE PLAFOND D'OPACITÉ EST FIXÉ PAR `--text-muted`, PAS PAR `--text`.
  Mesuré sur la palette Lullabies : plafond 0,25.
    texte principal sur motif : 10,0:1 à o=0,25 — très large marge
    texte muted               :  5,2:1 à o=0,25 ·  4,2:1 à o=0,35 ⇒ ÉCHEC AA
  ★ Vérifier le mauvais token fait croire à trois fois plus de marge.
  ⚠️ 0,25 N'EST PAS UNE CONSTANTE DU PRODUIT. Il se RECALCULE pour chaque palette.

★ DEUX SITUATIONS, DEUX OPACITÉS — et c'est la LARGEUR qui décide.
  Desktop : `<main>` porte `md:bg-bg`, le texte est sur un panneau opaque, il reste des
    marges vides ⇒ encre franche (tuile 600px, opacité 0,45).
  Mobile  : plus de marges (max-w-3xl ne contraint plus), panneau retiré, texte
    DIRECTEMENT sur le motif ⇒ plafond AA (tuile 400px, opacité 0,22).
  ★ Un fond fort exige de l'espace vide. Un téléphone n'en a pas. Aucun réglage ne donne
    les deux à la même largeur — d'où la bascule au breakpoint.

★ LE MASQUE DOIT PORTER SON ALPHA. `-webkit-mask-image` est alpha-only : une image en
  niveaux de gris exigerait `mask-mode: luminance` et rendrait un RECTANGLE PLEIN sous
  WebKit. Le bug ne plante pas — IL PEINT. ⇒ c'est ce que le test iOS doit valider.

FICHIERS :
  public/patterns/qiwichee-doodles-mask.webp  29 704 octets, alpha-porteur
  src/app/globals.css                         --pattern-ink-a/-b dans :root ;
                                              body::before + media query 640px
  src/app/page.tsx                            `bg-bg` RETIRÉ du wrapper pleine largeur ;
                                              `md:bg-bg` AJOUTÉ sur <main>

PROCESSUS ARTISTE : docs/briefs/BRIEF_motif_dessine.md
  ★ NE PAS demander une tuile répétable. Qiwi Chee est l'EXCEPTION (elle a composé la
    sienne). On demande 8–15 gribouillis SÉPARÉS, noir sur blanc, photo à plat sans ombre,
    envoi PAR LIEN. La composition de la tuile est NOTRE travail.
  ★ Noir franc obligatoire : le masque se dérive du CONTRASTE. Un crayon pâle donne un
    alpha faible qu'aucune opacité ne rattrape. La qualité se décide À LA PHOTO, pas au code.
  ★ Barrière de droits DANS LE RPC (famille `rights_web_confirmed`) : un fond s'affiche sur
    chaque page — ce bug-là ne planterait pas, IL PUBLIERAIT.
```

---

## 🖼️ MODULE BIO — LIVRÉ 2026-08-21

```
CE QUE C'EST : des couples texte/photo, ordonnés à la main, en carrousel horizontal.
DEUX RENDUS SUR LA MÊME SOURCE : le carrousel web (fait) et le PRESS KIT PDF (à venir).
Un press kit n'est pas un second module — c'est une seconde vue des mêmes lignes.

SCHÉMA (docs/briefs/bio_blocks.sql — ✅ LANCÉ ET VÉRIFIÉ) :
  artists      id · slug · name · created_at          ← ANCRE MULTI-TENANT
  bio_blocks   artist_id (NOT NULL, FK) · slug · sort_order · title · body ·
               image_path · image_hd_path · image_alt (NOT NULL) ·
               credits jsonb [{role,name}] ·
               rights_web_confirmed · rights_press_confirmed · rights_note ·
               usage_scope ('web'|'presskit'|'both') · is_published
  get_bio_blocks(p_artist_slug, p_usage)  security definer, execute → anon + authenticated

★ LA BARRIÈRE DE DROITS EST DANS LE RPC, PAS DANS LE CLIENT.
  Le futur rendu press kit ne PEUT PAS publier une photo non autorisée — ce n'est pas
  une consigne qu'un dev pourrait oublier, c'est une impossibilité côté base.
  (Télécom : on filtre sur le routeur, pas sur le poste client.)
  VÉRIFIÉ : web → 7 · presskit → 0 · artiste inconnu → 0.

CONTENU : 7 blocs, photos de MAËLYS JIBIDAR (série « Une dernière chose »).
  1 qui-je-suis · 2 entre-quatre-villes · 3 britney-et-elliott · 4 ce-que-je-n-aime-pas ·
  5 ce-que-j-aime · 6 avant-il-y-a-eu-boston · 7 une-derniere-chose
  usage_scope : 1,2,3,6 = both · 4,5,7 = web (trop intimes pour un dossier professionnel)
  ★ C'EST LE CONTENU RÉEL QUI A TRANCHÉ `usage_scope`, pas la théorie.

COMPOSANTS : src/app/components/BioSection.tsx · BioSwitcher.tsx · src/lib/constants.ts
  Départ TOUJOURS sur le premier bloc. PAS de recoloration par slide.

⚠️ DROITS PHOTO — ÉTAT RÉEL :
  Usage WEB : accordé oralement par Maëlys Jibidar (août 2026). Consigné dans rights_note.
  Usage PRESSE : NON DEMANDÉ. Mail rédigé, à envoyer — de préférence SIGNÉ PAR QIWI CHEE.
  FICHIERS HD : N'EXISTENT NULLE PART. Les 7 fichiers plafonnent à 1600 px. Si le disque
    de Maëlys tombe, la séance est perdue. image_hd_path reste null. → DEMANDE URGENTE.
  Transfert par LIEN (WeTransfer/SwissTransfer/Drive), JAMAIS WhatsApp/Instagram/iMessage.
```

---

## 🎚️ ENGAGEMENT LADDER — PASSE PARTIELLE 2026-08-21

```
★ RÈGLE ÉPICÈNE — MÉTHODE :
  1. Le libellé désigne-t-il une PERSONNE ? → il a un féminin → RÉÉCRIS.
  2. Réécris en : NOM ABSTRAIT · GROUPE NOMINAL · ADJECTIF INVARIABLE · VERBE.
  ⛔ PASSEUR → ✅ BOUCHE-À-OREILLE
  ✅ Fidèle à l'écoute · Présence constante · Mémoire de l'Atelier · De la première heure
  NOTE : une artiste qui se décrit à la 1ʳᵉ personne n'est PAS concernée.

TROIS PALIERS : visiteur (jamais affiché) · membre (déjà épicène) · abonne (seul sujet).
  ★ VALEURS DB : 'visiteur' | 'membre' | 'abonne' — texte machine, règle NON applicable.
  ★ LIBELLÉ AFFICHÉ : une seule constante de copy. Candidat « Complice ». Alternative :
    ne pas nommer du tout. Décision de Qiwi Chee.

BADGES : DÉRIVÉS de visit_count et joined_at à la lecture, JAMAIS STOCKÉS.
  Seuils validés : 5 · 15 · 30 visites.

SAISONS : seasons id · artist_id · slug · title · subtitle · starts_at · ends_at ·
  status · finale_event_id · created_at
  ⛔ PAS de currentPhase/phases Json. ⛔ PAS de table `rituals` (une règle, pas une ligne).

RYTHME RITUEL : 1×/semaine un signe de vie · 1×/mois un rendez-vous vivant · 1×/saison la finale.
  ★ Un battement hebdomadaire TENU vaut mieux que trois annoncés et deux honorés.

★ MODE DÉGRADÉ : si l'artiste ne confirme pas 2 h avant un rituel, annulation stylisée
  automatique. Dead-man's switch appliqué à l'engagement.
```

---

## 📥 DOCUMENT KIMI — TRIAGE 2026-08-21

```
GARDÉ : bibliothèque d'activités · rythme rituel · mode dégradé · privacyLevel sur le fan.
JETÉ : Prisma (perte de la RLS) · NextAuth · Next 14 · Cloudflare R2 · OpenAI ·
       les 6 paliers anglais non épicènes · l'habillage Tolkien.

⛔ DEUX DRAPEAUX ROUGES :
  1. `Treasury` avec vote des fans = intermédiation (DSP2/ACPR). Version acceptable :
     Treasury en LECTURE SEULE, miroir du compte Stripe DE L'ARTISTE. Aucun solde chez nous.
  2. La billetterie fait tomber l'exemption microentreprise de l'EAA ET rouvre la licence
     d'entrepreneur de spectacles. Plus chargebacks et responsabilité de remboursement.

★ Le tier 3 est bloqué non par Stripe mais par le STATUT LÉGAL de Qiwi Chee. Sans réponse.
```

---

## 🌐 MOTEUR DE COPIE — LIVRÉ EN BASE 2026-09-03

```
★★ LE LIEN COMPTE↔ARTISTE EXISTE ENFIN : `artist_accounts`.
  TABLE DE JOINTURE, PAS UNE COLONNE. La demande était « l'artiste OU SON AIDE » :
  une colonne owner_user_id marchait aujourd'hui et imposait de réécrire toutes les
  clauses RLS le jour où l'aide arrive. Le cas était DÉJÀ posé, pas hypothétique.
  ⇒ CECI FERME `owners` vs `artists`. event_engine.sql crée encore sa propre table
    `owners` : le CORRIGER pour pointer vers `artists` + `is_artist_member()` AVANT
    de le lancer.
  ⇒ ET : `auth.users` MÉLANGE FANS ET ARTISTES (4 comptes, dont 3 fans arrivés par
    magic link, aucune colonne ne les distingue). Toute policy demande « existe-t-il
    une ligne dans artist_accounts ? », JAMAIS « l'utilisateur est-il authentifié ? ».

TROIS COUCHES DE TEXTE, TROIS PROPRIÉTAIRES — inventaire complet : 159 chaînes.
  A · CHROME PLATEFORME   117 → fr.json/en.json, versionné git, JAMAIS éditable
  B · COPIE D'ARTISTE       7 → table site_copy, éditable par l'artiste
  C · CONTENU STRUCTURÉ    29 → bio_blocks, releases (tables + traductions)
  PARQUÉ : les 4 libellés de palier (règle épicène non résolue — ne pas expédier une
    violation dans une table éditable). À traiter avec le chantier LADDER.
  ★★ C'EST LE MODÈLE DE COÛT QUI REND L'OPTION INTERNATIONALE VENDABLE :
    A = 117 chaînes UNE FOIS par langue, pour toute la plateforme.
    B = 7 lignes par artiste et par langue.
    Si B avait fait 40, l'éditeur devenait un projet. À 7, c'est un formulaire.

★★ AVANT DE CLASSER UNE CHAÎNE EN B, VÉRIFIER SI C'EST UNE A AVEC UN PARAMÈTRE.
  QUATRE cas trouvés le même jour. Un pronom genré ou un nom d'artiste EN DUR ne fait
  PAS d'une chaîne de la copie d'artiste — il signale UN TROU À PARAMÉTRER.
    « Où viendrais-tu LA voir en concert ? » → `voir {artist}`      ⇒ reste A
    « © {year} Qiwi Chee. Tous droits… »     → `© {year} {artist}`  ⇒ reste A
  Sinon l'artiste #2 hérite du prénom de Qiwi Chee dans son propre pied de page.
  ★ Même famille que la règle épicène : on RESTRUCTURE pour que le problème ne puisse
    pas se poser, on ne cherche pas « le bon mot ».
  ⇒ 9 chaînes sont passées de B à A par ce test. B est tombé de 22 à 7.

★★ CLÉ PARTAGÉE = SENS PARTAGÉ, PAS ORTHOGRAPHE PARTAGÉE.
  `Ton adresse email` existe dans ContactForm ET dans AtelierGate. MÊMES MOTS
  aujourd'hui, DEUX CHAÎNES pour toujours (une demande de booking / la porte du fan).
  Fusionner sur la valeur du jour = devoir SCINDER une clé déjà en production, avec
  des lignes en base. Deux lignes au texte identique ne coûtent rien.
  ⚠️ 8 SITES DE DUPLICATION trouvés par l'audit — dont les 4 libellés d'objet, écrits
    DEUX FOIS (ContactForm et le corps du mail de notification). Modifier l'un laisse
    l'autre en silence. L'extraction corrige ça gratuitement.

★★ LANGUE D'ÉCRITURE ≠ LANGUE DE LA RACINE. DEUX COLONNES, PAS UNE.
  is_source   = la langue dans laquelle l'artiste ÉCRIT → Qiwi Chee : 'en'
  is_url_root = la langue servie sur `/`                → Qiwi Chee : 'fr'
  Elles pointent EN SENS OPPOSÉS pour la PREMIÈRE artiste (anglophone native, site
  français). Ce n'est pas de la généralisation spéculative — c'est le cas réel.

★★★ LE PLANCHER DE REPLI EST LA LANGUE PUBLIÉE, PAS LA LANGUE D'ÉCRITURE.
  PREMIÈRE VERSION DU RPC : demandé → source. Source = 'en', demande = 'en'
  ⇒ la chaîne se réduit à en→en, aucune ligne EN n'existe ⇒ ZÉRO LIGNE.
  En production : un `<h1>` VIDE, indiscernable d'un déploiement cassé.
  ⇒ TROIS NIVEAUX : demandé → source → url_root.
  ★ Le trou n'est PAS un cas limite : il existe pour CHAQUE artiste entre « j'ai
    déclaré ma langue d'écriture » et « je l'ai écrite ». Donc à chaque onboarding.
  ★ ATTRAPÉ PAR LE TEST, pas par la relecture. Test 4.8 (UNE seule clé traduite sur
    sept) a prouvé le rang 0 : six 'en' + une 'fr'. Le repli marche CLÉ PAR CLÉ,
    pas en tout-ou-rien.

★ LA PÉREMPTION SE DÉRIVE, ELLE NE SE STOCKE PAS.
  `source_hash` = hash de la valeur SOURCE contre laquelle la traduction a été relue.
  Comparaison À LA LECTURE. ⛔ PAS de booléen `needs_translation` maintenu par trigger :
  un drapeau de péremption qui périme lui-même est un bug particulièrement pénible.
  (Même principe que les badges dérivés de visit_count.)
  ★ source_hash NULLABLE = cas Belgique (deux langues d'auteur, aucune obsolescence à
    calculer). L'accommodation coûte une colonne nullable aujourd'hui, une refonte plus tard.

★ site_copy NE CONTIENT QUE DU PUBLIÉ. Brouillons et historique → copy_revisions,
  table EN INSERTION SEULE. Un retour arrière est une ÉCRITURE EN AVANT : republier une
  ancienne valeur insère une nouvelle révision, donc l'historique ne peut pas être
  corrompu par un rollback.
  ⇒ une traduction IA non validée NE PEUT PAS fuiter : le RPC public ne connaît que
    site_copy. Impossibilité STRUCTURELLE, pas consigne. (Famille de la barrière de
    droits dans get_bio_blocks.)

★ LES TRADUCTIONS IA SONT UN ÉCHAFAUDAGE, PAS UNE SOURCE.
  7 clés anglaises insérées en `origin='ai'`, `source_hash` NULL, et `artist_locales`
  garde `is_published=false` pour 'en' : AUCUN visiteur ne reçoit cet anglais.
  Qiwi Chee est ANGLOPHONE NATIVE — c'est ELLE qui écrira la vraie version, et le
  français sera estampillé contre SON anglais.
  ★ « Atelier » NE SE TRADUIT PAS : nom de produit, comme Résonance.
  ⚠️ Les blocs bio 4/5/7 sont trop intimes pour un dossier presse — leur anglais sera
    une RÉÉCRITURE, pas une traduction. Ne pas attendre du relire-et-valider.

FICHIER : docs/briefs/copy_engine_stage1_2.sql — ✅ LANCÉ ET VÉRIFIÉ 2026-09-03
  artist_accounts · artist_locales · site_copy · copy_revisions ·
  get_site_copy(slug, locale) · is_artist_member(artist_id, min_role)
  artist_id = 990b0d38-ffb8-4023-80ef-09c71ff5319a
  RLS ACTIVE, AUCUNE POLICY, AUCUN GRANT — délibéré : la lecture publique passe par un
  RPC security definer. Policies + grants arriveront AVEC l'éditeur, DANS LA MÊME
  TRANSACTION (grant sans policy = rien ; policy sans grant = 42501 qui ressemble à une
  panne d'auth — déjà perdu une soirée dessus sur `fans`).

⚠️ RIEN N'EST DÉPLOYÉ CÔTÉ PAGES. Elles lisent toujours leurs constantes en dur.
  ⚠️ ET : l'ancien page.tsx porte un const `artist` + 4 JSON-LD avec le nom, le genre et
    la description EN DUR. Ces faits existent MAINTENANT EN DEUX EXEMPLAIRES (code et
    site_copy), libres de diverger. À réconcilier dans la fenêtre `releases.ts` → table.

★ UN GABARIT A PEUT INTERPOLER UNE VALEUR B : `{artist} — {genre}` lit `artists.name`
  ET `site_copy`. La fonction de lecture côté app doit résoudre cette imbrication.
  À prévoir DÈS l'étape 4, pas à rattraper après.

ÉTAPES RESTANTES : 3b (extraire les 117) · 4 (les pages lisent le RPC) ·
  5 (next-intl : `[locale]`, /en, hreflang) · 6a éditeur · 6b traduction IA ·
  6c file d'attente + digest QUOTIDIEN (OVH SMTP, jamais Mailchimp : transactionnel).
```

---

## 🧭 NAV DANS LE LAYOUT — LIVRÉ 2026-09-04 (`afd538d`)

```
★★ UN ROUTE GROUP `(public)` EST LA BONNE FRONTIÈRE. PAS UN LAYOUT DE SEGMENT.
  Les layouts Next.js S'IMBRIQUENT, ils ne se REMPLACENT pas : un
  `src/app/atelier/layout.tsx` NE PEUT PAS annuler ce que le layout RACINE rend
  au-dessus de lui. (Erreur commise dans le brief, corrigée par Claude Code.)
  ⇒ `src/app/(public)/` porte SiteNav ; `/atelier/*` reste DEHORS et n'hérite que du
    layout racine. Les parenthèses n'apparaissent PAS dans l'URL.
  ★ LE PIÈGE : le layout RACINE s'applique à TOUTES les routes. Y monter la nav
    publique la ferait apparaître sur /atelier et /atelier/welcome — dont tout l'objet
    est de garder la personne DANS un parcours. C'est une décision PRODUIT, pas un
    détail de rendu.
  ★ STRUCTURE > CONDITION : `usePathname()` aurait imposé `'use client'` ET serait une
    règle qu'on oublie. Un route group est une impossibilité.
  ✅ VÉRIFIÉ EN PRODUCTION : /atelier n'a aucun en-tête.

★ ANCRE DEPUIS UNE AUTRE PAGE : `#music` depuis /contact cherche une ancre DANS
  /contact. Le lien NE PLANTE PAS — IL NE FAIT RIEN. ⇒ `/#music`, absolu.
  ★ `<a>` DÉLIBÉRÉ (pas `<Link>`) sur les ancres : `<Link>` ne garantit pas le
    défilement lors d'un changement de route. VÉRIFIÉ EN PREVIEW : /contact →
    « Musique » arrive bien SUR la section. Le lint `no-html-link-for-pages` est
    supprimé sur ces deux lignes AVEC LE MOTIF ÉCRIT À CÔTÉ — sinon une session future
    le « corrigera ».

★ HEADER STICKY ⇒ `bg-bg` OBLIGATOIRE. Sans fond opaque, le contenu défile DESSOUS.
  ★ `scroll-mt-*` s'est révélé INUTILE ici : les sections ont déjà assez de padding.
    MESURÉ, pas supposé — on n'ajoute pas du CSS pour un problème qu'on n'a pas.

★ CONTACT : le mailto est SORTI de la phrase d'intro (deux canaux dans une phrase = le
  visiteur hésite) et redescendu SOUS le formulaire, en repli : « Si le formulaire ne
  fonctionne pas : … ». L'adresse RESTE dans le HTML — un crawler ne remplit pas de
  formulaire. Le cadrage supprime le CHOIX sans supprimer la DÉCOUVRABILITÉ.

FICHIERS : src/app/components/SiteNav.tsx (serveur, pas de 'use client') ·
  src/app/(public)/layout.tsx (fragment nu — AUCUN wrapper, donc rien n'enterre le motif) ·
  src/app/(public)/page.tsx et (public)/contact/page.tsx (DÉPLACÉS : git confirme
  « rename … 88% / 80% »).
```

---

## ☁️ VERCEL — VARIABLES D'ENVIRONNEMENT (appris à la dure 2026-09-04)

```
★★★ VÉRIFIER LA PORTÉE **PREVIEW**, PAS SEULEMENT PRODUCTION.
  `NEXT_PUBLIC_SUPABASE_URL` et `_ANON_KEY` étaient en **Production SEULE** depuis
  juin. Toute preview crashait en `MIDDLEWARE_INVOCATION_FAILED` :
  « Your project's URL and Key are required to create a Supabase client ».
  ⇒ TOUTE branche aurait échoué de la même façon. Ce n'était PAS un bug de 3a.
  ★★ ET ÇA N'AURAIT JAMAIS ÉTÉ TROUVÉ EN MERGEANT DIRECTEMENT : la production avait
    ses variables. C'est L'ÉTAPE PREVIEW ELLE-MÊME — sautée en août — qui a révélé le
    trou, à son premier usage réel.

★ VERCEL REFUSE D'AJOUTER UN ENVIRONNEMENT À UNE VARIABLE EXISTANTE.
  La case « Preview » reste grisée : conflit de nom avec l'entrée Production.
  ⇒ SUPPRIMER puis RECRÉER avec les deux cases cochées. Il n'y a pas d'autre chemin, et
    l'échec est SILENCIEUX (la ligne reste « Production », sans message d'erreur).

★ TYPE **CONFIG**, PAS **SECRET**, POUR TOUT `NEXT_PUBLIC_`.
  Secret = illisible après enregistrement ⇒ impossible de vérifier ce qui est stocké,
  ce qui a transformé un diagnostic de deux minutes en une heure.
  ★ La clé anon EST publique par conception (elle part dans chaque page). C'est la RLS
    qui protège, pas le secret de la clé.
  ⛔ Ne JAMAIS retirer le préfixe `NEXT_PUBLIC_` malgré l'avertissement Vercel : Next
    n'inline QUE ce préfixe côté navigateur.
  ⛔ `SUPABASE_SERVICE_ROLE_KEY` reste serveur-only et SANS préfixe : elle contourne la RLS.

★ REDÉPLOYER EN DÉCOCHANT « Use existing Build Cache » : les `NEXT_PUBLIC_` sont
  INLINÉES À LA COMPILATION. Un build en cache reporte l'ancienne configuration.

★ OBSERVABILITY (offre gratuite) NE MONTRE PAS LES TRACES, seulement des compteurs.
  Le message d'erreur réel est dans **Deployments → le déploiement → onglet Logs**,
  scopé à ce déploiement, sans filtre à combattre.

⚠️ LES PREVIEWS NE PEUVENT PAS TESTER L'AUTH : origine différente ⇒ pas de session, et
  le Site URL Supabase pointe vers la production (config PAR PROJET, learning 9). Une
  route protégée se vérifie APRÈS merge, en production, avec `git revert -m 1 HEAD` prêt.
```

---

## 📜 CONTRAT D'ARCHITECTURE RÉSONANCE (2026-09-04 — S'APPLIQUE À TOUT CODE NOUVEAU)

```
⚠️ CE CONTRAT DÉCRIT LA CIBLE. LA MAJEURE PARTIE DU CODE ACTUEL LE VIOLE.
   Il lie tout code écrit À PARTIR DE MAINTENANT. L'existant est traité par un
   AUDIT DE REMÉDIATION (voir la liste des tâches), à faire APRÈS le carrousel —
   inutile d'auditer du code qu'on est sur le point de remplacer.

RÈGLES :
  · JAMAIS de texte, donnée, constante ou chemin EN DUR.
  · JAMAIS inventer une structure ou un champ.
  · JAMAIS d'appel Supabase DEPUIS UN COMPOSANT.
  · TOUJOURS passer par les clients d'API de module :
      catalogueClient.getSongs()
      bioClient.getBioBlocks()
      copyClient.getCopy()
      contactClient.submitMessage()
      modulesClient.getEnabledModules()
  · TOUJOURS vérifier l'activation du module via getEnabledModules(slug).
  · TOUJOURS charger le texte via getCopy(slug, locale).
  · Composants PURS, RÉUTILISABLES, MODULAIRES.
  · « artiste » se traite comme une ENTITÉ GÉNÉRIQUE.
    ★ C'est ce qui rendra possible un humoriste, un cirque, un conteur SANS
      réécriture. Ça coûte une discipline de nommage aujourd'hui, une refonte plus tard.

★ ÉTAT RÉEL AU 2026-09-04 — À NE PAS CONFONDRE AVEC LA RÈGLE :
  ⛔ AUCUN des cinq clients n'existe. BioSection appelle le RPC Supabase
     directement ; releases.ts est un const ; get_songs n'a AUCUN appelant.
  ⛔ `modulesClient.getEnabledModules()` N'EXISTE NI EN CODE NI EN BASE. Il n'y a
     pas de table de modules, pas d'état d'activation. La règle « toujours
     vérifier l'activation » est donc ASPIRATIONNELLE tant que le mécanisme
     n'est pas construit. Ne pas la lire comme une description de l'existant.
  ⚠️ `artwork_path` porte encore `/hybrid-fruit-cover.jpg` : c'est de la DONNÉE
     (conforme à l'esprit), mais les fichiers vivent toujours dans public/.
     Conformité partielle, à finir le jour du passage à Storage.

★ LE PREMIER CLIENT ÉCRIT FAIT RÉFÉRENCE. `catalogueClient` naît avec le
  carrousel v2 ; les quatre autres suivent sa forme. Écrire le deuxième
  différemment du premier, c'est avoir deux conventions pour toujours.
```

---

## 🎵 CATALOGUE — CHANSON D'ABORD, LIVRÉ EN BASE 2026-09-04

```
POURQUOI : Hybrid Fruit était UNE diapo et les gens écoutaient la piste 1.
  Six diapos = six occasions d'être découverte. Ce n'est pas un changement
  d'affichage, c'est un AUTRE MODÈLE DE DONNÉES — d'où la table maintenant,
  avant le carrousel, plutôt qu'un remodelage plus tard.

★★ DEUX PARCOURS, ET UN SEUL EXISTAIT.
  1. DÉCOUVERTE — une chanson à la fois, flèches, on ne sait pas ce qui vient.
     Le carrousel fait déjà ça bien.
  2. ACCÈS DIRECT — quelqu'un veut « Une dernière chose ». Faire défiler
     jusqu'à elle n'est pas un accès, c'est un labyrinthe. RIEN ne le couvre.
  ⇒ D'où la LISTE DE TITRES à côté du carrousel : accès direct, vue d'ensemble,
    titres lisibles par un crawler, et remplace les 4 pastilles (qui ne passent
    pas à 9). Et les ancres `/#slug` — le lien qu'on met dans le mail d'annonce.

SCHÉMA (docs/briefs/catalogue_songs.sql — ✅ LANCÉ ET VÉRIFIÉ) :
  releases              id · artist_id · slug · title · type ('album'|'ep'|'single') ·
                        released_on · artwork_path · artwork_alt · buy_url · sort_order
  songs                 id · artist_id · release_id · slug · title · track_no ·
                        media_provider · media_asset_id · media_type ·
                        audio_path · duration_s · artwork_path (NULL → repli release) ·
                        rights_stream_confirmed · rights_note · is_published
  release_translations / song_translations   (objet, locale) → descriptor · source_hash
  get_songs(slug, locale)  security definer · repli 3 niveaux · execute → anon+authenticated

★ TROIS CHEMINS MÉDIA, PAR ORDRE DE PRÉFÉRENCE : audio_path (NOTRE lecteur) →
  media_provider (iframe tiers) → rien (pochette seule).
  ⇒ MIGRATION CHANSON PAR CHANSON : tant qu'audio_path est null, comportement
    inchangé. Pas de big-bang.

★ `type` EST UN ÉNUMÉRÉ DE PLATEFORME, `descriptor` EST DE LA COPIE D'ARTISTE.
  « Single — clip officiel » se scinde : « Single » traduit UNE FOIS dans fr.json
  pour tous les artistes, « clip officiel » par release et par langue.
  (Trouvé par l'audit des 159 chaînes — c'est le même test A-avec-paramètre.)

★ LA POCHETTE DE CHANSON EST NULLABLE ET RETOMBE SUR CELLE DE LA RELEASE.
  `coalesce` dans le RPC. ⇒ Qiwi Chee envoie une vidéo pour UN titre, on remplit
  UNE ligne, cette diapo change. Sans déploiement. VÉRIFIÉ : les 6 pistes de
  Hybrid Fruit rendent bien /hybrid-fruit-cover.jpg sans pochette propre.

★ LA BARRIÈRE DE DROITS EST DANS LE RPC : audio_path n'est rendu que si
  rights_stream_confirmed. Diffuser un fichier depuis NOTRE domaine n'est pas
  intégrer le lecteur d'un tiers. Dilemma vient du catalogue LEILANI et peut
  relever d'un autre accord. (Famille de rights_web_confirmed.)

DONNÉES AMORCÉES : 4 releases · 9 chansons (Lullabies YouTube L0mHWXa2UyQ ·
  6 pistes Hybrid Fruit en Bandcamp track= · Une dernière chose · Dilemma).
  ⚠️ Dilemma est saisi en 'album' avec un `album=` : à CONFIRMER (une chanson ?).

★★★ YOUTUBE « TOPIC » : EMBARQUEMENT IMPOSSIBLE — ERREUR 153.
  Les 6 pistes de Hybrid Fruit sont sur « Qiwi Chee - Topic », chaîne
  AUTO-GÉNÉRÉE par YouTube à partir de la livraison DistroKid. Qiwi Chee n'y a
  AUCUN accès : pas de Studio, pas de réglages. Test direct de
  youtube-nocookie.com/embed/<id> ⇒ « Erreur de configuration du lecteur ».
  ★ DEUX MINUTES DE TEST ONT ÉVITÉ UNE SESSION CONSTRUITE SUR DU SABLE.
  ⇒ ISSUE PRIVILÉGIÉE : elle whiteliste sa chaîne dans DistroKid (Official
    Artist Channel) puis téléverse les 6 titres sur @qiwichee elle-même. Les
    vues, commentaires et abonnés reviennent alors SUR SA CHAÎNE au lieu d'une
    page Topic que personne ne visite.
  ⇒ REPLI : MP3 auto-hébergés (Supabase Storage), notre lecteur, notre pause.

★ LA PAUSE ILLISIBLE DE BANDCAMP N'EST PAS CORRIGEABLE PAR NOUS.
  L'iframe est cross-origin : son état nous est invisible, ses contrôles
  inaccessibles. Un bouton pause dessiné par nous ne saurait pas quoi afficher.
  ⇒ La seule vraie issue est de cesser de dépendre de leur lecteur.
  ⚠️ ET L'AFFORDANCE DE LECTURE ÉTAIT DÉJÀ BONNE : EmbedPlayer a un bouton
    pleine surface, un disque d'accent de 64 px, un triangle, un focus ring.
    ★ DIAGNOSTIC ERRONÉ DEUX FOIS AVANT DE LIRE LE CODE (affordance, puis
      autoplay — déjà présent). LIRE AVANT DE PROPOSER.

⚠️ RIEN N'EST DÉPLOYÉ : le site lit toujours src/data/releases.ts. La bascule se
  fait AVEC le carrousel v2, en une fois, sur une branche, avec preview.
```

---

## 🎠 CARROUSEL V2 — LIVRÉ EN PRODUCTION 2026-09-06 (`71545d1`)

```
CHAÎNE COMPLÈTE : get_songs → catalogueClient → MusicSection (serveur) →
  SongSwitcher (client) → CarouselLayout (mécanisme pur).
  `src/data/releases.ts` et `ReleaseSwitcher.tsx` SUPPRIMÉS. Le site lit la base.

★★ TROIS ZONES, TROIS RÔLES — c'est ce qui tient à 200 chansons.
  1. LE CARROUSEL est purement VISUEL : pochette + lecteur, aucun texte.
  2. LE BLOC ÉPINGLÉ porte TOUT le texte de la chanson affichée : titre,
     sortie · type · année, crédits, et les paroles plus tard.
  3. LA LISTE ne sert qu'à NAVIGUER.
  ⇒ PROBLÈME RÉSOLU : liste SOUS le carrousel, le surlignage descendait hors
    écran dès la 6ᵉ chanson. Liste AU-DESSUS, elle repoussait le contenu trop
    bas. Le bloc épinglé rend la question caduque — la chanson active a sa
    place à elle, quelle que soit la longueur de la liste.
  ★ AUCUN DÉFILEMENT AUTOMATIQUE : la page ne bouge jamais sous les pieds de
    quelqu'un qui explore. Le repère est le bloc, pas une liste qui se recale.
  ★ LA CHANSON ACTIVE RESTE DANS LA LISTE. La retirer créerait un trou mouvant.

★ SCROLL INTERNE EN DESKTOP UNIQUEMENT (`md:max-h-80 md:overflow-y-auto`).
  Un cadre défilant dans une page défilante, sur mobile, c'est deux zones qui se
  disputent le doigt. À la souris le problème n'existe pas.

★★ L'EFFET DE CARTE — ET L'ARITHMÉTIQUE QUI LE GOUVERNE.
  Le fragment de voisin se lisait comme une BORDURE, pas comme un contenu.
  Ce n'était PAS un manque de largeur : le `scale` MANGEAIT la marge que la
  largeur dégageait. MESURÉ en desktop : 720 de scroller, 518 d'actif ⇒ 202 de
  marge, mais seulement 44 visibles de chaque côté. Les 114 manquants =
  `gap-4` (32) + `scale(0.92)` (41 par voisin).
  ⇒ CORRECTIFS CUMULÉS : scale 0,92 → 0,96 · `gap-4` SUPPRIMÉ (le scale crée
    déjà la séparation, deux mécanismes pour un effet) · largeurs 88→78 % mobile,
    80→72 % desktop.
  ⇒ RÉSULTAT MESURÉ : desktop 44 → 80 px · mobile 8 → 28 px.
  ★ SUR 352 px, CHAQUE PIXEL MONTRÉ AU VOISIN EST RETIRÉ À L'ARTWORK. Il n'y a
    pas de réglage qui serve les deux : c'est un curseur, pas un problème.

★ HIÉRARCHIE DE DÉMARRAGE : ancre > featured > aléatoire.
  `is_featured` sur `songs`, index unique partiel (une seule par artiste).
  ⚠️ AUJOURD'HUI AUCUNE N'EST À TRUE — sinon l'aléatoire ne sert JAMAIS.
    Le drapeau est fait pour la fenêtre de sortie : la nouvelle chanson en
    avant pendant deux semaines, puis on le retire.
  ★ L'ANCRE NE DÉFILE PAS TOUTE SEULE : le navigateur cherche `#flatline` au
    chargement initial, AVANT que React n'ait monté les diapos. Le carrousel
    s'ouvrait au bon endroit et la page restait en haut. ⇒ défilement refait à
    la main dans `requestAnimationFrame`, avec un décalage d'en-tête.

⚠️⚠️ TROIS VALEURS COUPLÉES À LA HAUTEUR DU HEADER, ET RIEN NE LES RELIE :
  `py-2` dans SiteNav · `scroll-mt-14` ×2 dans (public)/page.tsx ·
  `HEADER_OFFSET = 56` dans SongSwitcher.
  Changer l'une casse les deux autres EN SILENCE. À unifier via une variable
  CSS `--header-height`. (Trois ajustements successifs ont déjà été nécessaires.)

⚠️ `.bio-slide` est resté à 88 % SANS effet de carte ni media query.
  Les deux carrousels sont censés rester jumeaux : BioSwitcher doit consommer
  CarouselLayout (prévu dès le plan), sinon on maintient deux mécanismes.
```

---

## 🔗 SHARE CARD — LIVRÉ EN PRODUCTION 2026-09-13 (`dc955b6` + `1ede4b6`)

```
Bouton de partage sur chaque diapo du carrousel. Génère une image côté client
(canvas 2D), la partage via Web Share API, avec repli sur copie de lien.
Testé de bout en bout sur Android : la carte part avec l'image, le lien ramène
sur la bonne chanson.
Brief complet et divergences résolues : docs/briefs/BRIEF_share_card.md

MODULE : src/lib/modules/share/
  types.ts · deepLink.ts · tokens.ts · ShareCard.tsx · useShareSong.ts ·
  ShareButton.tsx
TOUCHÉ : SongSwitcher.tsx · MusicSection.tsx · (public)/page.tsx (Suspense)

─── FORME DU LIEN ───────────────────────────────────────────────────────────

  https://qiwichee.com/?release=<slug>&song=<slug>#music

★★ PAS DE ROUTE /music. Elle n'existe pas — le carrousel vit dans la section
   #music de (public)/page.tsx. Un lien vers /music renverrait un 404.
★★ LE PARAMÈTRE `song` PORTE LE SLUG, JAMAIS UN UUID. Un UUID dans une URL
   partagée n'est lisible ni par un humain ni par un crawler, et le slug sert
   déjà d'ancre. ★ LE SLUG EST L'IDENTIFIANT DU CATALOGUE — `Song` n'a même
   pas de champ `id` (le RPC n'en retourne pas).
⛔ NE PAS « rétablir » un champ id dans ShareableSong pour y recopier le slug :
   deux noms pour un fait, une session future croirait tenir un identifiant
   technique distinct. Refusé le 2026-09-08, même motif que owners/artists.
⚠️ origin et path NE SONT PAS EN DUR : ils descendent en props depuis
   MusicSection (ShareDeepLinkConfig). origin vient de NEXT_PUBLIC_SITE_ORIGIN.
   ⇒ Variable créée sur Vercel le 13/09, type Config, TROIS environnements.

─── TROIS VALEURS QUI SE RESSEMBLENT ET NE SONT PAS DE MÊME NATURE ──────────

  NEXT_PUBLIC_SITE_ORIGIN  varie selon le DÉPLOIEMENT   → env. Vercel
  identity.domain          varie selon l'ARTISTE        → artists.domain (TODO)
  PLATFORM_WORDMARK        ne varie JAMAIS ('Résonance')→ constante de code

★ Elles se confondent AUJOURD'HUI parce qu'un seul artiste est en ligne. C'est
  exactement le genre de coïncidence qui fige une mauvaise structure.
⚠️ `identity.domain` n'est PAS un TODO 3b — un nom de domaine NE SE TRADUIT PAS.
   Sa destination est artists.domain, fenêtre de migration des colonnes
   d'artiste (avec pattern_path / palette).
⚠️ BUG VÉCU : platformWordmark avait été rempli avec 'Qiwichee'. La carte
   affichait « qiwichee.com » à gauche ET « Qiwichee » à droite — le même fait
   deux fois, et la trace de la plateforme disparaissait.

─── LE MOTIF N'EST PAS UNE WAVEFORM ─────────────────────────────────────────

⛔⛔ AUCUNE ANALYSE AUDIO N'EST POSSIBLE. Les lecteurs sont des iframes
   cross-origin (Bandcamp, YouTube) : aucun échantillon PCM n'est lisible
   depuis notre page. Le motif est un HACHAGE DÉTERMINISTE DU SLUG — même
   chanson, même dessin, sur tous les appareils, dans le temps.
★ LE COMMENTAIRE DE DÉCISION DANS ShareCard.tsx DOIT ÊTRE PRÉSERVÉ MOT POUR
  MOT. Sans lui, une session future prend ce motif pour de la donnée et bâtit
  dessus.
⇒ Le jour où audio_path sert nos propres MP3 (rights_stream_confirmed), une
  vraie analyse devient possible. Ce sera une AUTRE fonction, pas une
  correction de celle-ci.

─── CANVAS ET TOKENS CSS ────────────────────────────────────────────────────

★★★ `canvas` NE COMPREND PAS `var(--accent)`. ctx.fillStyle veut une valeur
   concrète. La règle hex-clean tient quand même : on résout les tokens via
   getComputedStyle au moment du dessin (src/lib/modules/share/tokens.ts).
   ⇒ RESSERVIRA pour tout export d'image : press kit PDF, cartes d'événements.
⚠️ LIRE --font-bricolage ET --font-inter DIRECTEMENT, pas --font-display /
   --font-body : ces derniers sont des ALIAS, getPropertyValue renverrait la
   chaîne brute `var(--font-bricolage)`, inutilisable dans ctx.font.
⚠️ `await document.fonts.ready` AVANT DE DESSINER. Sans ça la carte sort en
   fonte de repli — bug silencieux, image déjà partagée.
⚠️ img.crossOrigin = 'anonymous' : sans effet tant que les pochettes sont dans
   public/, INDISPENSABLE le jour où elles partent sur Supabase Storage. Sans
   en-tête CORS côté bucket, le canvas est « tainted » et toBlob() lève.
★ tokens.ts JETTE si un token manque. Voulu : un échec bruyant vaut mieux
  qu'une carte aux couleurs vides qui circule sur Instagram.

─── GÉOMÉTRIE DE LA CARTE ───────────────────────────────────────────────────

1080 × 1350 (4:5, survit au recadrage Instagram feed et Stories).
ART_SIZE 840, pochette CENTRÉE via artX = (CARD_WIDTH - ART_SIZE) / 2 = 120.
⚠️ artX gouverne TOUTE l'horizontale : pochette, titre, contexte, motif, pied
   (y compris CARD_WIDTH - artX pour l'alignement à droite). PAD ne sert plus
   QUE pour la verticale. Mélanger les deux produit deux marges gauches.

★★ LE MOTIF EST ANCRÉ SOUS cursorY, PAS SOUS CARD_HEIGHT.
   Avant : deux systèmes de coordonnées indépendants — texte descendant depuis
   la pochette, motif calculé depuis le bas du canvas. Un titre sur 1 ligne
   les faisait se croiser. CONSTATÉ SUR UNE CARTE RÉELLE PARTAGÉE.
⛔ DESSINER LE TEXTE PAR-DESSUS LES BARRES N'EST PAS UNE SOLUTION — ça déplace
   le problème du code vers l'œil du lecteur. Proposition refusée le 13/09.
⇒ WAVE_HEIGHT = 60 : hauteur GARANTIE dans les deux cas (1 ou 2 lignes de
  titre), donc le motif est CONSTANT d'une carte à l'autre. C'est la signature
  visuelle de la plateforme — elle ne peut pas dépendre du nombre de
  caractères du titre.
⚠️ Le plancher des barres est PROPORTIONNEL (actualWaveHeight * 0.05), pas
   fixe : un plancher fixe tasse le motif en ligne plate quand la hauteur baisse.

─── PARTAGE : TROIS ÉTAGES DE REPLI ─────────────────────────────────────────

  1. navigator.share AVEC fichier   (Android, iOS)
  2. navigator.share SANS fichier   (Chrome desktop, Android partiel)
  3. presse-papier + téléchargement (Firefox desktop, tout le reste)

★ AbortError EST TRAITÉ À PART : si la personne ferme elle-même la feuille de
  partage, ce n'est pas une panne, c'est une décision. Ne pas lui télécharger
  un PNG en réponse.
⚠️ navigator.share EXISTE SUR CHROME DESKTOP mais canShare({files}) est faux :
   Linux n'a pas de feuille de partage système. Que WhatsApp ou Gmail soient
   INSTALLÉS ne change rien — rien ne les relie au navigateur.
   ⇒ LE PARTAGE AVEC IMAGE NE SE TESTE QUE SUR TÉLÉPHONE.
⚠️ SAFARI iOS INVALIDE LE GESTE UTILISATEUR pendant un await long. Parade :
   pré-génération sur pointerdown / pointerenter / focus, pour que le clic
   n'ait plus qu'à partager. ⛔ PAS ENCORE TESTÉ SUR iOS.
★ CACHE BORNÉ À 4 CARTES (LRU via l'ordre d'insertion de Map). Sans plafond,
  un bouton par diapo × 200 chansons = 200 PNG de 1080×1350 en mémoire.

─── PLACEMENT DU BOUTON ─────────────────────────────────────────────────────

bottom-3 left-3, pastille rounded-full bg-bg/80 shadow-sm, variante ICÔNE SEULE.
⛔ NE JAMAIS LE REMETTRE EN HAUT À DROITE : YouTube y place ses réglages,
   Bandcamp son icône de partage. Constaté en preview, bouton recouvert.
   Le bas droit reçoit la barre de progression YouTube dès la lecture.
   Le BAS GAUCHE est le seul coin qu'aucun des deux ne revendique.
★ ICÔNE SEULE, aucun texte visible : le carrousel reste purement visuel. Le mot
  « Partager » vit dans l'aria-label, lu par les technologies d'assistance.
  La variante `labelled` existe dans ShareButton mais n'est PAS câblée.

─── HIÉRARCHIE DE DÉMARRAGE — ÉTENDUE ───────────────────────────────────────

  #hash  >  ?song=  >  featured  >  aléatoire

★★ BUG VÉCU (2026-09-13) : resolveInitialIndex lisait window.location.hash
   mais IGNORAIT ?song=. Elle tombait sur Math.random(), et le useEffect du
   deep link programmait un scroll concurrent. Deux mécanismes, aucun ordre
   garanti. Symptôme : ?song=seek-the-light ouvrait « idwry », puis
   « Lullabies » au rechargement — un résultat QUI VARIE, signature du random.
⛔ NE PAS RÉSOUDRE EN ORDONNANT LES EFFETS ni par un setTimeout : convention
   qu'une session future casserait sans la voir.
⇒ RÉSOLU EN RENDANT LE CONFLIT IMPOSSIBLE : ?song= est traité COMME UNE ANCRE
  dans resolveInitialIndex. Un seul mécanisme décide du point de départ. Le
  useEffect reste pour la navigation post-montage et devient idempotent.

─── ASYMÉTRIE ÉMISSION / RÉCEPTION ──────────────────────────────────────────

★★ RECEVOIR UN LIEN ET POUVOIR EN ÉMETTRE UN NE SONT PAS LE MÊME DROIT.
   Une chanson SANS POCHETTE n'est pas partageable (une carte sans visuel ne
   doit pas circuler) mais reste ATTEIGNABLE par lien.
⇒ Le mapping toShareableSong retourne null si artwork est absent → pas de
  bouton sur cette diapo. MAIS la résolution du deep link entrant cherche dans
  `songs` COMPLET, pas dans les seules chansons partageables.
★ Même forme que la règle des droits : un booléen PAR USAGE, pas un état global.

─── PIÈGE DE TEST ───────────────────────────────────────────────────────────

⚠️⚠️ UN LIEN PARTAGÉ DEPUIS UNE PREVIEW POINTE VERS LA PRODUCTION.
   C'est VOULU (un lien doit survivre à la mort de la preview), mais ça rend
   le partage INTESTABLE de bout en bout tant que la branche n'est pas mergée.
   ★ A COÛTÉ UN FAUX DIAGNOSTIC le 13/09 : « le deep link ne marche pas »
     alors qu'il atterrissait sur l'ancien code de main.
⇒ Tester le deep link en ouvrant l'URL de preview À LA MAIN avec les
  paramètres. Tester le partage complet APRÈS le merge.
★ L'URL stable d'une branche est `<projet>-git-<branche>-<compte>.vercel.app` —
  elle suit chaque push. L'autre (hachée) fige un déploiement précis.

─── RESTE À FAIRE (éditorial, avec Qiwi Chee) ───────────────────────────────

[ ] ÉLISION : « Extrait de Une dernière chose » se lit mal. Une règle
    d'élision serait disproportionnée ⇒ changer le kicker pour une forme qui
    ne s'élide pas (« Extrait · », « Sur »).
[ ] REDONDANCE : quand le titre de la release est identique à celui de la
    chanson (singles), la ligne de contexte se répète.
    ⇒ Règle possible : masquer kicker + titre de release si égalité.
[ ] Le brief docs/briefs/BRIEF_share_card.md contient encore des blocs de code
    d'une version dépassée de ShareButton (classes Tailwind arbitraires
    text-[color:var(--…)] au lieu de text-muted). Le linter les signale.
[ ] « idwry » (piste 6 de Hybrid Fruit) ne ressemble pas à un titre — donnée
    probablement mal saisie dans `songs`. À vérifier avec Qiwi Chee.
```

---
## 🌐 DOMAINE CANONIQUE — LIVRÉ ET VÉRIFIÉ 2026-09-30

```
CIBLE ATTEINTE : https://qiwichee.com (HTTPS, sans www) est l'UNIQUE hôte public.
★★ ZÉRO LIGNE DE CODE. Tout s'est fait dans le dashboard Vercel.

ÉTAT AVANT (découvert à la lecture, pas supposé) — L'INVERSE DE LA CIBLE :
  qiwichee.com      → 308 vers www.qiwichee.com
  www.qiwichee.com  → Production (le vrai site)
  qiwichee.fr       → 308 vers www.qiwichee.fr
  www.qiwichee.fr   → Production (UNE COPIE COMPLÈTE du site)

ÉTAT APRÈS (Vercel → Settings → Domains) :
  qiwichee.com        → Production
  www.qiwichee.com    → 301 → qiwichee.com
  qiwichee.fr         → 301 → qiwichee.com  (DIRECT, pas via www.qiwichee.fr : pas de chaîne)
  www.qiwichee.fr     → 301 → qiwichee.com
  qiwichee.vercel.app → Production (laissé tel quel)

★ ORDRE DE BASCULE : l'apex en Production AVANT de rediriger quoi que ce soit vers lui.
  L'inverse crée une boucle côté serveur.

★★ RISQUE DE BOUCLE CÔTÉ NAVIGATEUR — MESURÉ AVANT DE BASCULER :
  Un 308 est permanent ⇒ un navigateur PEUT le garder en cache. Ancien cache
  « .com → www » + nouveau « www → .com » = ERR_TOO_MANY_REDIRECTS, chez les gens qui
  connaissent le mieux le site.
  ⇒ `curl -sI https://qiwichee.com | grep -i cache-control` a rendu
    `public, max-age=0, must-revalidate` : redirection revalidée à chaque visite,
    PAS de cache durable ⇒ bascule sûre.
  ★ Si ça avait été un max-age long : garder www comme canonique était l'option honnête.

CODES OBSERVÉS (curl, production) :
  https://… (www, .fr, www.fr)   301 · 1 saut
  http://qiwichee.com            308 · 1 saut (montée HTTPS de Vercel, NON réglable)
  http://www.* / http://*.fr     308 puis 301 · 2 sauts — ACCEPTÉ, ne pas « corriger » en code
  chemin + query CONSERVÉS : /contact?test=1 arrive intact.

DNS OVH (lu par dig, non modifié) : un seul A 216.198.79.1 sur chaque apex · www en CNAME
  vers 42d7eef65754d8a8.vercel-dns-017.com · aucun AAAA · aucun CAA · MX OVH inchangés
  (.com mx0-mx4, .fr mx1/2/3 — ordre d'affichage variable, même ensemble).
SUPABASE : Site URL DÉJÀ https://qiwichee.com. Callbacks www et .fr LAISSÉS dans la liste
  (liens déjà dans des boîtes mail). À retirer plus tard, sans urgence.

TESTS FONCTIONNELS (tous OK) : formulaire contact (ligne en base 7ee8e8a0… + mail reçu) ·
  magic link Atelier sur qiwichee.com · Share Card depuis Android · qiwichee.fr tapé sur
  téléphone.
  ⚠️ Les fans connectés sur www devront se reconnecter UNE fois (cookie lié à l'hôte).

★★ CANONIQUES : DÉJÀ CORRECTES AVANT LA SESSION. Toutes disaient qiwichee.com sans www,
  même quand le site était servi sur www. Rien de cassé côté SEO.
⚠️ CORRECTION DE CE FICHIER : `(public)/page.tsx` NE SURCHARGE PAS le canonique (aucun
  `export const metadata`). Seul `/contact` le fait. Le piège noté ailleurs était faux
  pour la page d'accueil.

⛔ PHASE 2 (canonicalUrl() lisant NEXT_PUBLIC_SITE_ORIGIN) — REPORTÉE, VOLONTAIREMENT.
  NEXT_PUBLIC_SITE_ORIGIN varie par DÉPLOIEMENT ; le domaine canonique varie par ARTISTE.
  Avec deux artistes sur un déploiement, une variable ne peut pas donner deux canoniques.
  ⇒ Source réelle = `artists.domain`. Le faire maintenant = le faire deux fois.
  ⛔ Claude Code proposait aussi de dériver `shareDomain` de NEXT_PUBLIC_SITE_ORIGIN :
     REFUSÉ, même motif que la décision du 13/09 (trois valeurs qui se ressemblent).

CHAÎNES EN DUR À REMÉDIER — fenêtre `artists.domain` (avec pattern_path, palette,
  distributeur). 12 occurrences exécutées :
  URLs (8) : layout.tsx 19/27/36 · contact/page.tsx 26/30/40 · (public)/page.tsx 13 ·
             MusicSection.tsx 45 (shareDomain)
  IDENTITÉ D'ARTISTE DANS LES MAILS (4) — MANQUÉES par le rapport de Claude Code :
             constants.ts 2 (CONTACT_EMAIL) · mailService.ts 155 (nom d'expéditeur
             « Contact qiwichee.com ») · api/contact/route.ts 184 (préfixe d'objet) et 199
             (pied de mail)
  ⇒ l'artiste #2 recevrait des mails de booking signés « qiwichee.com ».
  Brief : docs/briefs/BRIEF_canonical_domain.md (bloc STATUS en tête).
```

---

## 🔐 ROTATION DES SECRETS — SMTP LIVRÉE 2026-09-30, DEUX RESTANTS

```
DÉCLENCHEUR : capture d'écran de `.env.local` du 13/09 exposant SMTP_PASSWORD +
  IP_HASH_SALT + CRON_SECRET. 17 jours d'exposition.

★★ LE MOT DE PASSE SMTP N'EST PAS UN SECRET APPLICATIF, C'EST LE MOT DE PASSE DE LA
  BOÎTE OVH. Même identifiant pour l'envoi (SMTP 587) et la relève (IMAP 993).
  ⇒ QUATRE consommateurs, pas un :
     1. Vercel (SMTP_PASSWORD, Production + Preview)
     2. .env.local
     3. SUPABASE — custom SMTP ACTIVÉ (host pro2.mail.ovh.net, port 587,
        sender hello@qiwichee.com, Sender name « Qiwi Chee »). DÉCOUVERT EN SESSION,
        n'était noté NULLE PART. Sans lui, la rotation cassait les magic links.
     4. Clients de messagerie (téléphone de Qiwi Chee, poste de Bassim)

★ ORDRE DE BASCULE (fenêtre de panne ≈ 15 min, mesurée) :
  OVH → Vercel → SUPABASE → redéploiement → .env.local → clients → tests
  ★ SUPABASE AVANT LE REDÉPLOIEMENT : il applique le changement à l'ENREGISTREMENT
    (pas de build), Vercel demande un déploiement. Faire Supabase d'abord rétablit
    les magic links tout de suite ; seule la notification de contact reste muette
    pendant le build — et le store-and-forward garantit qu'aucun message n'est perdu.
  ⛔ NE PAS cliquer le « Redeploy » du bandeau Vercel : il saute la case du cache.
    Passer par Deployments → la ligne Production → Redeploy → DÉCOCHER le build cache.

★ GÉNÉRATION SANS AFFICHAGE :
  LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 24 | xclip -selection clipboard
  ⛔ CARACTÈRES INTERDITS DANS UN .env : $ " ' ` \ # et l'espace.
    Next interprète `$` comme une référence de variable ⇒ mot de passe TRONQUÉ EN
    SILENCE, fichier d'apparence correcte, authentification qui échoue sans indice.
  ★ Type SECRET dans Vercel = valeur JAMAIS relisible. Le diagnostic d'un échec est
    « re-saisir », jamais « comparer ». Coller depuis le gestionnaire, pas retaper.

VÉRIFIÉ EN PRODUCTION : formulaire de contact (chemin Vercel) ET magic link
  (chemin Supabase). DEUX chemins indépendants, DEUX tests.

RESTE À FAIRE :
  [ ] ★★ ÉTAPE ⑩ — TÉLÉPHONE DE QIWI CHEE encore sur l'ancien mot de passe.
      IMAP pro2.mail.ovh.net, 993, SSL. Tant que ce n'est pas fait, sa relève de
      hello@ est en erreur d'authentification : le canal pro est muet DE SON CÔTÉ
      alors que tout fonctionne du nôtre.
      ⛔ Ne pas transmettre le mot de passe par un canal qui en garde trace.
  [ ] ★ IP_HASH_SALT + CRON_SECRET — les deux ENSEMBLE, un seul redéploiement.
      CRON_SECRET : Vercel l'injecte automatiquement en `Authorization: Bearer` sur
        l'appel du cron déclaré dans vercel.json. AUCUN appelant externe à prévenir.
        Test manuel via Vercel → Cron Jobs, ne pas attendre 4 h du matin.
  [ ] ★ MAILCHIMP_API_KEY porte un badge « Needs Attention » dans Vercel (ajoutée le
      28/04, Production + Preview). NON LUE.
```

### ⚠️ DÉCOUVERTE CONNEXE — `emailService.ts` PEUT PERDRE DES FANS EN SILENCE

```
`subscribeFan` est appelé depuis auth/confirm/route.ts ET auth/callback/route.ts,
  donc APRÈS CHAQUE confirmation de magic link. Les deux appels sont enveloppés dans
  un catch → console.error, puis la connexion aboutit normalement.
⇒ Si la clé Mailchimp est invalide (cf. « Needs Attention »), le fan est connecté,
  content, et N'ARRIVE JAMAIS dans Mailchimp. Personne ne le voit.
★ C'est EXACTEMENT le mode de panne refusé pour le formulaire de contact (cut-through
  contre store-and-forward). Le canal fan a le défaut que le canal pro n'a pas.
⇒ À trancher : persister l'inscription en base AVANT Mailchimp, comme contact_messages.
  MAILCHIMP_API_KEY est absente de .env.local ⇒ en local, l'inscription échoue toujours.
```

### ✏️ AMENDEMENT DE RÈGLE — IP_HASH_SALT

```
ANCIENNE RÈGLE : « Le sel ne se fait PAS tourner : le changer rend les anciens hashs
  INCOMPARABLES. Il se documente, il ne se gère pas. »
NOUVELLE RÈGLE : « Le sel ne tourne pas SANS RAISON. Une fuite en est une. »
POURQUOI : le plafond se DÉRIVE d'un comptage sur la DERNIÈRE HEURE ⇒ rotation = au
  pire une heure de quotas remis à zéro. En face, un sel connu sur un espace de 2^32
  adresses se force en quelques secondes : un sel exposé ne protège plus rien.
⚠️ Les lignes existantes de contact_messages gardent leurs anciens hashs. Perte de
  CORRÉLATION avant/après, pas de sécurité.
```

---

## 📸 CAPTURES D'ÉCRAN — RÈGLE DE MÉTHODE (2026-09-30)

```
★★ AVANT DE DEMANDER UNE CAPTURE D'ÉCRAN : NOMMER CE QU'IL NE FAUT PAS CADRER.
  La charge repose sur l'IA qui DEMANDE, jamais sur Bassim qui capture — il est
  concentré sur le champ à montrer, pas sur ce qui traîne derrière.
  ⇒ Toute demande de capture porte SOIT une zone précise (« cadre uniquement
    l'en-tête »), SOIT un avertissement explicite (« ferme le terminal d'abord »).
  Zones à risque par défaut : terminal · .env.local ouvert dans l'éditeur · onglet de
    dashboard affichant des clés · gestionnaire de mots de passe.
  ⚠️ Enfreinte le 2026-09-13 : trois secrets exposés, une session entière de rotation.

★ NE PAS OUVRIR .env.local DANS L'ÉDITEUR PENDANT UNE SESSION AVEC CAPTURES.
  Un onglet survit longtemps à l'usage qui l'a justifié.
```

---

## 🎧 DISTRIBUTEUR = DISTROKID · OAC CONFIRMÉ (2026-09-30)

```
★★ LE DISTRIBUTEUR EST DISTROKID. Prérequis de 11 tâches sur 18 du plan de présence
  du 7 septembre — la question est CLOSE, la donnée doit descendre en base.

★★ OFFICIAL ARTIST CHANNEL (OAC) — DÉJÀ EN PLACE, VÉRIFIÉ VISUELLEMENT.
  Témoins sur youtube.com/@qiwichee : NOTE DE MUSIQUE à droite du nom (pastille
  propre à l'OAC, distincte de la vérification classique) + onglet « RELEASES »
  (n'existe QUE sur un OAC). 633 abonnés · 10 vidéos.
  ⇒ LA CHAÎNE « - Topic » A FUSIONNÉ. Le learning 37 (erreur 153, vidéos d'une
    chaîne Topic non intégrables) NE S'APPLIQUE PLUS à cette chaîne.

★★ CONSÉQUENCE : LA BASCULE BANDCAMP → YOUTUBE DEVIENT TESTABLE.
  Les trois conditions, inchangées :
   1. UNE VIDÉO PAR CHANSON → l'onglet « Releases » répond directement : titres
      séparés = OK, objet album unique = NON.
   2. INTÉGRATION AUTORISÉE, PISTE PAR PISTE → ⛔ OUVRIR LA VIDÉO NE SUFFIT PAS.
      Tester en `<iframe src="https://www.youtube.com/embed/ID">`. Une vidéo visible
      sur la chaîne peut refuser de s'afficher sur un site tiers.
   3. BARRIÈRE DE DROITS → question à poser, pas à tester.
  ⚠️ BANDCAMP VEND, YOUTUBE NON. S'il sort du carrousel, il RESTE dans « Aussi sur → ».
  ★ ARGUMENT NOUVEAU : 633 abonnés YouTube contre 31 auditeurs mensuels Spotify.
    Rapport ≈ 20:1. Le lecteur YouTube n'est pas un substitut esthétique, c'est le
    format où son audience est DÉJÀ. La bascule est de la DONNÉE (`songs`), pas du code.

★ OAC CHEZ DISTROKID = LIBRE-SERVICE, PAS UN TICKET.
  Features → Special Access → YouTube Official Artist Channel, ou
  distrokid.com/YouTubeOfficialArtistChannels.
  ⚠️ IRRÉVERSIBLE : DistroKid ne peut ni annuler une revendication, ni déconnecter
    une chaîne, ni transférer le statut. Supprimer la chaîne ne le révoque pas.
    Le nom de chaîne doit correspondre EXACTEMENT aux métadonnées d'artiste.
    ⇒ Pour un futur artiste : VÉRIFIER LE NOM AVANT DE SOUMETTRE. Un coup, pas de reprise.
  Prérequis : ≥ 1 vidéo publique téléversée à la main (les Shorts ne comptent pas).

ÉTAT DE LA PHASE 1 DU PLAN DE PRÉSENCE :
  1.1 Spotify for Artists   PROBABLE (liens du site présents sur les profils) — à confirmer
  1.2 Apple Music for Artists PROBABLE — à confirmer
  1.3 Deezer for Creators    PROBABLE — à confirmer
  1.4 YouTube OAC            ✅ CONFIRMÉ
  ⚠️ « Probable » vient d'une INFÉRENCE (le lien du site se renseigne depuis l'outil
    d'artiste), pas d'une lecture. Les comptes sont peut-être sous l'identifiant de
    Qiwi Chee ⇒ vérification impossible sans elle.
```

---

## 🗺️ PLAN DE PRÉSENCE — CE QU'IL APPORTE À RÉSONANCE

```
★★ LE GÉNÉRIQUE N'EST PAS LA LISTE DE PLATEFORMES (elle se périme et elle est
  musicale). C'EST LA COLONNE « Depends on » DE LA MASTER CHECKLIST.
  Lue comme un graphe : distributeur → OAC + audit des stores · catalogue live sur
  Amazon → revendication Amazon · Spotify for Artists → pitch éditorial · admin
  Facebook → Bandsintown. C'est une MACHINE À ÉTATS PAR ARTISTE, pas une todo.
  ⇒ Ce que le module doit porter :
     1. un ÉTAT par (artiste, plateforme) : absente | livrée | revendiquée, + id
        externe + date + source de vérification
     2. les ARÊTES DE DÉPENDANCE entre tâches → ce qui est actionnable MAINTENANT
     3. le DISTRIBUTEUR comme QUESTION D'ONBOARDING, pas comme champ de profil
  ★ Un humoriste n'a ni Spotify ni SACEM, mais il a un diffuseur, des plateformes et
    des dépendances. La structure tient, le vocabulaire change.

★ DONNÉE À DESCENDRE EN BASE (elle vit aujourd'hui dans un Markdown) :
  Spotify 4Bu89sfVzy14qW0dK8Ugbs · Deezer 204585817 · Apple 1676154343 · DistroKid.
  ⇒ MÊME FENÊTRE DE MIGRATION que artists.domain / pattern_path / palette.
  ⇒ Table `artist_platforms` plutôt que des colonnes : elle porte l'ÉTAT, pas juste
    l'identifiant. artist_id dès la création (règle générale).

⚠️ NE PAS CONFONDRE : Chartmetric / Soundcharts (phase 5.3 du plan) sont des outils
  de suivi EXTERNES. Rien à voir avec la couche d'analytique interne ni avec la
  décision `events` générique, toujours à trancher.

★★ FRICTION DE BÊTA-TEST N°1 — ET ELLE N'EST PAS SUR LE SITE :
  Deux personnes travaillent sur une liste de 18 tâches SANS ÉTAT PARTAGÉ. Bassim ne
  sait pas où elle en est, elle ne sait pas ce qui est livré, et un Markdown
  ré-uploadé n'a pas de mémoire. La tâche 6.3 (capture d'e-mails) est faite depuis
  longtemps et figure toujours comme à faire.
  ⇒ C'EST LE PRODUIT. La plateforme doit répondre à « où en est-on ? ».
  ⇒ Rustine d'ici là : colonnes STATUT et QUI dans la master checklist, et en faire
    le document qu'on MET À JOUR, pas celui qu'on relit.
```

---

## 📝 DEUX PROMPTS REÇUS — TRAITEMENT DÉCIDÉ (2026-09-30)

```
★★ LES DEUX SONT EN AVAL DU PLAN DE PRÉSENCE, PAS À CÔTÉ. Le prompt UX implémente
  ses phases 4 et 6.3 ; le prompt consultant propose de le réordonner.

PROMPT 1 — « senior UX designer / artist-website strategist »
  ✅ À GARDER : c'est le PREMIER document du projet qui énonce un OBJECTIF DE
     CONVERSION (découvrir → écouter → rejoindre l'Atelier → revenir) plutôt qu'une
     liste de fonctionnalités. Sa discipline « inspecter avant de modifier » et
     « ne rien prétendre sans vérification » sont déjà les règles maison.
  ⛔ NE PAS LE LANCER SUR LE DÉPÔT EN L'ÉTAT :
     1. Il VIOLE LE CONTRAT D'ARCHITECTURE : il prescrit des chaînes en dur
        (« Entre dans L'Atelier », texte du héros, message de section Live) au moment
        où la tâche 3b en EXTRAIT 117. Il défait le moteur de copie en le construisant.
     2. Il FORCE TROIS DÉCISIONS OUVERTES : section Live ⇒ tranche `events` par
        accident · section Vidéos ⇒ suppose l'intégration autorisée · « un seul lien
        Écouter partout » ⇒ menace Bandcamp, seul chemin d'achat.
     3. Il est ENTIÈREMENT de la mise en avant ⇒ derrière MENTIONS LÉGALES et
        POLITIQUE DE CONFIDENTIALITÉ, toujours ⛔ bloquantes.
  ⇒ SEULE PARTIE EXÉCUTABLE AUJOURD'HUI : l'audit, points 1 à 9 de « First task ».
    Lecture seule, aucun diff. Couper tout ce qui suit.
  ⇒ Puis scinder : (a) docs/briefs/architecture_information.md — parcours, ordre des
    sections, taxonomie des CTA, accessibilité, performance. AUCUNE chaîne française,
    AUCUN nom propre. (b) une liste mappée : déjà fait / bloqué par X / faisable.

PROMPT 2 — « consultant Music Business / Fan Growth »
  ★ C'est en réalité LA SPÉCIFICATION D'UN MODULE (« Présence »), pas un rapport.
  ⛔ INEXÉCUTABLE TEL QUEL : il demande d'analyser « la roadmap actuelle » SANS LA
     FOURNIR. Un modèle en inventera une plausible ⇒ optimisations portant sur un
     document fictif, indiscernables d'un vrai travail.
     ⇒ JOINDRE LE PLAN DE PRÉSENCE DU 7 SEPTEMBRE. Sinon : 3e source de vérité.
  ⛔ Ses KPI mensuels supposent une couche d'analytique ⇒ MÊME BLOCAGE `events` que
     le prompt 1, atteint par un chemin indépendant. Signal fort : trancher.
  ⇒ AJOUTS OBLIGATOIRES :
     · cadrage d'incertitude en tête : « si une information manque, demande-la ;
       n'invente ni chiffre, ni état de compte, ni statut de plateforme »
       (sa priorité 3 demande de vérifier les lyrics sur 5 services)
     · LIVRABLE 7 : « pour chaque action, indiquer si elle est GÉNÉRIQUE (tout artiste
       la suivra) ou SPÉCIFIQUE à Qiwi Chee. Pour les génériques : quelle donnée la
       plateforme doit stocker, et à quel moment de l'onboarding elle se demande. »
       ★ C'est CE point qui transforme un rapport en spécification produit.
  ⇒ OÙ : projet STRATÉGIE, pas ici. Sortie rapatriée en deux endroits —
     docs/briefs/module_presence.md (générique, sans nom propre) et le reste FUSIONNÉ
     dans le plan de présence existant, qui n'est pas dupliqué.
  ★ EPK (sa priorité 6) = meilleur candidat immédiat : bios courte/longue FR+EN, donnée
    presque pure, blocs de bio déjà en base, atterrit sur le chantier bilingue. Les DEUX
    prompts le réclament indépendamment.
```

---

---

## 🎬 BASCULE BANDCAMP → YOUTUBE — FAITE EN PRODUCTION 2026-12-15

```
★★ LES 9 CHANSONS SONT SUR YOUTUBE. Donnée seulement (`songs`), aucun code,
  aucun déploiement : le site relit la base à chaque visite (rendu dynamique,
  cookies() dans le client Supabase serveur).
  Script : docs/briefs/songs_youtube_switch.sql (sauvegarde + bascule auto-vérifiée
  + retour en arrière).

  Lullabies L0mHWXa2UyQ (inchangée) · Flatline gCU3tL6qV6U · Espresso Martini
  UIhnJJWmbOI · Seek the Light SDha81Vfk4o · Talk to your friend FIDAcA5pyYM ·
  At the seams BPFahole-6E · idwry fGDgzYv5vpM · Une dernière chose F5lXggy_nrs ·
  Dilemma GVgiDnqE01I (catalogue LEILANI — ACCORD DE QIWI CHEE OBTENU le 15/12).

  VÉRIFIÉ : get_songs → 9 × youtube/video · mobile : pause en UN appui, lancer une
  2ᵉ chanson arrête la 1ʳᵉ.
  SAUVEGARDE : table `songs_media_backup_20261215` (anciens IDs Bandcamp), RLS
  active, aucune policy. ⇒ À SUPPRIMER quand la bascule aura tenu ~1 mois.
  Banc de test : docs/tools/test-youtube.html (voir learning 55).

⚠️ BANDCAMP RESTE : releases.buy_url + « Aussi sur → ». Seul le LECTEUR a changé.
★ UN SEUL LECTEUR À LA FOIS = DÉMONTAGE, PAS PAUSE : SongSwitcher garde un seul
  activeEmbedSlug ; activer une diapo démonte l'iframe de l'autre. Indépendant du
  fournisseur. Le défilement SEUL n'arrête pas la lecture (voulu — à confirmer
  avec Qiwi Chee).
```

---

## 🎤 CONCERTS V1 + LIEN PHOTOGRAPHE + MENU MOBILE — LIVRÉ 2026-12-15 (`d9d8fd5`)

```
CONCERT : jeudi 17/12/2026 21:00 · Qiwi Chee & remax707 · Au Bon Coin,
  28 Rue Henri Barbusse, 93300 Aubervilliers · Entrée libre · affiche de @pourpreu
  (droits OBTENUS). Testé en preview Vercel sur téléphone : 21:00 affiché (UTC OK).

★★ TABLE `concerts`, PAS `events`. DECISIONS.md réserve `events` depuis mai au
  JOURNAL D'ACTIVITÉ (logs, métriques RED, partages). event_engine.sql prenait
  `events` pour ses concerts : COLLISION détectée avant tout lancement.
  SQL : docs/briefs/concerts/etape1…4.sql (rejouables, une requête par étape).
  RLS active, AUCUNE policy, AUCUN grant. Écritures au SQL Editor.

★★ LES CONCERTS PASSÉS RESTENT VISIBLES (décision de Bassim, 15/12).
  Ils PROUVENT l'activité scénique : programmateurs, dispositifs comme GIVE ME FIVE!
  (Réseau MAP), moteurs de recherche. RPC `get_concerts(slug)` : tout sauf
  draft/cancelled, `is_past` calculé PAR LA BASE (repli fin = début + 4 h).
  Affichage : « À venir » (chronologique) puis « Concerts passés » (plus récent en
  tête), grisés par `text-muted` SEUL — opacity-70 refusée (3,6:1 < 4,5:1 AA).
  JSON-LD MusicEvent pour À VENIR ET PASSÉS (avec `image`, `eventAttendanceMode`,
  sérialisé avec `<` → <).

★ CHAÎNE : get_concerts → concertsClient (2ᵉ client de module, forme de
  catalogueClient) → ConcertsSection (serveur) → ConcertArticle.
  Props : artistSlug + artistName + artistUrl depuis page.tsx (`artist.*`), jamais
  de nom en dur dans le composant. `safeHttpsUrl` PARTAGÉ (src/lib/url/), utilisé par
  concerts ET BioSection.
★ AFFICHE : public/concerts/<slug>.jpg (1414×2000, 292 Ko). cover_* rendus SEULEMENT si
  cover_rights_confirmed (barrière DANS le RPC). Ratio `aspect-[1/1.414]` (format A) +
  object-contain : un autre format donne des marges, jamais une déformation.
  Seule la 1ʳᵉ affiche À venir est `loading="eager"` (LCP mobile, learning 60).
★ PLACEMENT : entre le hero et AtelierGate (la prochaine date = l'info la plus urgente).
★ LIEN PHOTOGRAPHE : clé `url` dans bio_blocks.credits → maelysjibidar.com (7 blocs).

★★ MENU BURGER (mobile < sm) : MobileMenu.tsx (client) + SiteNav.tsx (serveur).
  UNE liste NAV_LINKS (ordre de la page : Concerts · Atelier · À propos · Musique ·
  Contact) partagée desktop/mobile. Panneau en SUPERPOSITION (`absolute top-full`) :
  la hauteur du header NE CHANGE PAS ⇒ py-2 / scroll-mt-14 / HEADER_OFFSET intacts.
  Fermeture : lien · Escape (focus rendu au bouton) · `pointerdown` extérieur.
  `aria-label="Navigation principale"` (dette « Primary » soldée).
  AtelierGate : id="atelier" + scroll-mt-14.
```

---

## 🔑 HARD-WON LEARNINGS (standing)

```
1. LE CHEMIN SOURCE DU SCRIPT DE BACKUP est la seule vérité sur ce qui est sauvegardé.
2. QUAND DEUX CALCULS DU MÊME NOMBRE DIVERGENT, re-dériver depuis la formule.
3. FLEXBOX MIN-WIDTH TRAP : min-w-0 / max-w-full sur le wrapper.
4. Un fichier coupé à une taille exactement en puissance de deux = copie interrompue.
5. Quarantaine-puis-suppression bat rm direct.
6. Les invocations de cron Vercel SONT loguées sous Observability → Cron Jobs.
7. LES DOCUMENTS DE STRATÉGIE IMPORTÉS PORTENT UN VOCABULAIRE ÉTRANGER. Input, pas spec.
8. UNE RÈGLE ÉNONCÉE COMME UN TIMING EST SOUVENT UN PROXY POUR UNE RÈGLE DE STRUCTURE.
9. LA CONFIG PLATEFORME EST PAR PROJET, PAS PAR TENANT (Site URL, templates, SMTP).

★ 10. (2026-08-21) **CODE ÉCRIT ≠ CODE SERVI.** Trois heures perdues sur un carrousel.
   Cause : Next.js bloque le hot-reload en cross-origin (test depuis 192.168.1.5:3000).
   L'AVERTISSEMENT ÉTAIT DANS LES LOGS DU SERVEUR DÈS LE PREMIER DÉMARRAGE.
   RÈGLE : quand le comportement contredit le code lu, vérifier que le code lu est celui
   qui est servi — AVANT de corriger. Corollaire : dev = localhost.

★ 11. (2026-08-21) QUAND DEUX CHOSES IDENTIQUES SE COMPORTENT DIFFÉREMMENT, c'est ce qui
   est réellement servi qui diffère. ON AVAIT UN CARROUSEL QUI MARCHE À TROIS FICHIERS DE
   DISTANCE, ON NE L'A PAS LU. Lire le code qui fonctionne AVANT de déboguer l'autre.

★ 12. (2026-08-21) `position` EST UN MOT-CLÉ POSTGRES à géométrie variable : accepté comme
   nom de colonne, refusé comme paramètre de sortie (`returns table`). Erreur 42601.
   ★ Ne pas spéculer sur un mot-clé — LANCER et lire l'erreur.

★ 13. (2026-08-21) LES DROITS NE SONT PAS UN ÉTAT DE L'ŒUVRE, MAIS UN ÉTAT PAR USAGE.
   CE BUG NE PLANTE PAS — IL PUBLIE. Un booléen par usage, vérification dans le RPC.

★ 14. (2026-08-21) LE RÉSUMÉ DE CLAUDE CODE N'EST PAS LE DIFF.
   → `cat` et `git --no-pager diff` soi-même. C'est plus rapide que d'insister.
   ★ MISE À JOUR 2026-08-23 : sur brief scopé et explicite, le rapport s'est révélé EXACT
     (5 vérifications, toutes confirmées au diff) et il n'a PAS committé. La règle ne
     change pas — on vérifie quand même — mais la QUALITÉ DU BRIEF déplace le résultat.
     Un brief qui NOMME LE PIÈGE obtient un travail qui l'évite.

★ 15. (2026-08-22) **`tsc --noEmit` VALIDE UN FICHIER *VALIDE*, PAS LE *BON* FICHIER.**
   Un vieux page.tsx traînait dans ~/Downloads ; le `cp` l'a installé ; tsc est passé au vert.
   RÈGLE : après tout `cp` depuis Downloads, VÉRIFIER LE FICHIER REÇU — `head -3` (le
   chemin est en commentaire d'en-tête) ou `wc -l`. Un contrôle de types n'est PAS un
   contrôle d'identité.
   ★ ÉLARGI 2026-08-23 : tsc ne prouve rien non plus sur la SÉMANTIQUE. Un champ optionnel
     rendu obligatoire par une vérification non conditionnelle compile parfaitement.
     Les points qui comptent se relisent À L'ŒIL, sur le diff. Liste explicite dans le brief.

★ 16. (2026-08-22) **CHERCHER LE TEXTE, PAS LE NOM DE FICHIER.**
   `ls src/components/` n'a montré aucun footer ; il y en avait un, EN DUR dans page.tsx.
   `grep -rn "rights reserved" src/` l'aurait trouvé en une seconde.
   ⚠️ Et le grep est CASE-SENSITIVE : chercher `phone` ne trouve pas `errPhone`.
     Un compte de résultats n'est pas un compte de zones touchées.

★ 17. (2026-08-22) **UN MESSAGE D'ERREUR EXACT PEUT ÊTRE INUTILISABLE.**
   DEUX NIVEAUX, DANS CET ORDRE : (1) PRÉVENIR — afficher la contrainte AVANT l'erreur ;
   (2) SIGNALER — sous le champ, avec aria-invalid + aria-describedby + focus.
   ★ APPLIQUÉ AU TÉLÉPHONE 2026-08-23 : l'indication « tu peux laisser vide » est
     TOUJOURS visible. Pour un champ facultatif, la prévention est le message principal.

★ 18. (2026-08-22) **DEUX DOSSIERS DE COMPOSANTS COEXISTENT** — `src/components/`
   (AtelierGate, CitiesPicker) et `src/app/components/` (le reste). Suivre la MAJORITÉ
   existante. Unifier est un chantier PROPRE, à faire d'un coup.

★ 19. (2026-08-23) **`drop function` EMPORTE LES GRANTS.**
   Changer la signature d'un RPC impose drop + create ; le drop supprime l'ACL. Sans
   `grant execute` dans LA MÊME TRANSACTION, le premier appel suivant renvoie 403 —
   potentiellement des heures plus tard. On ne remplace pas une interface sans remettre
   ses ACL dans le même commit.

★ 20. (2026-08-23) **UN PARAMÈTRE OPTIONNEL EN FIN DE SIGNATURE = DÉPLOIEMENT EN DEUX TEMPS.**
   PostgREST appelle par arguments NOMMÉS : l'ancienne route reste valide contre la nouvelle
   fonction. La base a migré 2 h avant la route, sans fenêtre cassée. VÉRIFIÉ par un appel
   à l'ancienne signature, pas supposé.
   ⇒ Toute évolution de RPC doit VISER cette propriété : ajouter en fin avec un défaut.
     Insérer au milieu ou changer un type = big-bang obligatoire.

★ 21. (2026-08-23) **LIRE LA RUNNING-CONFIG DE LA BASE, PAS LE FICHIER DU REPO.**
   `pg_get_functiondef(p.oid)` rend le corps RÉEL ; `docs/briefs/*.sql` est l'INTENTION.
   Et `pg_get_function_identity_arguments` donne les types EXACTS que `drop function`
   exige — devinés, ils créent la surcharge qu'on cherchait à éviter.
   Vérification qui compte : UNE SEULE LIGNE dans pg_proc, avant ET après.

★ 22. (2026-08-23) **LE RETOUR DU RPC DIT CE QU'IL PRÉTEND AVOIR FAIT ; LA TABLE DIT CE
   QUI S'EST PASSÉ.** Une validation qui retourne `{ok:false}` mais écrit quand même est
   pire que pas de validation : elle a l'air de marcher. Chaque test de refus se conclut
   par un `select` qui prouve l'ABSENCE de la ligne.

★ 23. (2026-08-23) **LA FENÊTRE DE GRATUITÉ D'UNE MIGRATION EST UNE RESSOURCE PÉRISSABLE.**
   Le champ téléphone est passé devant les mentions légales — objectivement plus
   importantes — parce que c'était le seul item dont le COÛT AUGMENTAIT en attendant.
   Critère de priorisation à réutiliser : qu'est-ce qui coûte plus cher dans un mois ?

★ 24. (2026-08-26) **UN CONTENEUR PLEINE LARGEUR À FOND OPAQUE MASQUE UNE COUCHE `fixed`.**
   `<div className="min-h-screen bg-bg">` recouvrait `body::before` partout. Le motif ne
   s'affichait pas mal — IL ÉTAIT ENTERRÉ.
   ★ LE SYMPTÔME DÉSIGNAIT LA CAUSE : visible seulement en BAS de page et sur `/contact`
     — exactement là où le conteneur s'arrête et là où il n'existe pas.
   ⇒ Couche `fixed` partiellement visible ⇒ CHERCHER LE COUVERCLE avant de déboguer la couche.
   ⚠️ Le panneau et la page portent la MÊME couleur : aucun bord ne le signale. Il ne se
     voit QUE par l'absence de motif dessous. (Famille du learning 10 : le code était bon,
     le rendu était intercepté.)

★ 25. (2026-08-26) **UN ORNEMENT D'ARTISTE SE LIVRE EN MASQUE ALPHA, JAMAIS EN RASTER
   COLORÉ.** La forme dans le fichier, la couleur dans `:root`. Mesuré : 168 Ko → 29,7 Ko,
   hex-clean respecté, et un changement d'encre coûte deux tokens au lieu d'un ré-export.

★ 26. (2026-08-26) **UN PLAFOND DE CONTRASTE EST FIXÉ PAR LE TOKEN LE PLUS FAIBLE, PAS PAR
   LE TEXTE PRINCIPAL.** `--text` tenait jusqu'à o=0,5 ; `--text-muted` lâchait à 0,35.
   ⇒ Toute vérif AA se fait sur le token le PLUS FAIBLE présent sur la surface, et le
     chiffre obtenu ne vaut QUE pour cette palette — il se recalcule quand elle change.

★ 27. (2026-08-26) **`file` NE SUFFIT PAS À IDENTIFIER UNE IMAGE SUR CE POSTE.** Il renvoie
   « RIFF (little-endian) data, Web/P image » : ni dimensions, ni alpha, ni encodage.
   L'identité d'un binaire, c'est `stat -c %s` comparé à la taille attendue.
   (Extension du learning 15 : `head -3` marche pour du texte, pas pour du binaire.)

★ 28. (2026-08-26) **`git checkout -b` PUIS `checkout main && merge && push` LANCÉS
   D'AFFILÉE = PUSH DIRECT EN PRODUCTION.** La preview Vercel n'existe qu'ENTRE les deux,
   au moment du `git push -u origin <branche>`. Enchaîner les deux moitiés saute l'étape
   entièrement — et RIEN ne le signale.
   ⇒ Ce sont deux MOMENTS séparés par un test, pas une séquence de commandes.
   ★ APPLIQUÉ LE 2026-09-04, et l'étape a IMMÉDIATEMENT payé : voir learning 35.

★ 29. (2026-09-03) **UN COMPTE DE RÉSULTATS N'EST PAS UN COMPTE D'OCCURRENCES.**
   `grep -n CONTACT_EMAIL` a rendu 3 lignes pour 4 usages : deux tenaient sur la même
   ligne. (Extension du learning 16, qui portait sur la casse.)

★ 30. (2026-09-03) **LE SQL EDITOR SUPABASE N'AFFICHE QUE LA DERNIÈRE REQUÊTE.**
   Deux `select` collés dans le même onglet ⇒ le résultat du premier est perdu SANS
   AUCUN AVERTISSEMENT. Une requête de vérification = un onglet.

★ 31. (2026-09-04) **`grep` LIT LE DISQUE, L'ÉDITEUR GARDE UN TAMPON.**
   Un grep a montré l'ANCIEN état d'un fichier non enregistré et on a cru à une
   incohérence entre l'éditeur et la base. `Ctrl+S` AVANT tout `grep` ou `git diff`.

★ 32. (2026-09-04) **PAS DE HEREDOC COLLÉ POUR DU CONTENU LONG — LA RÈGLE EXISTAIT
   DÉJÀ ET A ÉTÉ ENFREINTE.** Un `cat >> fichier << 'EOF'` de 40 lignes a été entrelacé
   par le terminal : lignes dans le désordre, `EOF` jamais reçu, fichier corrompu.
   `git checkout <fichier>` a tout restauré (il était committé).
   ⇒ Télécharger puis `cp`, ou coller dans VS Code et enregistrer. JAMAIS le terminal.
   ⇒ Et si un collage a l'air bizarre : `Ctrl+C` AVANT Entrée. Après Entrée, bash est
     déjà en train de parser et le mal est fait.

★ 33. (2026-09-04) **`git diff HEAD` NE MONTRE PAS LES FICHIERS NON SUIVIS.**
   Après un déplacement de fichiers, le diff n'affichait QUE des suppressions — les
   nouveaux étaient en `??`. Pour comparer un fichier déplacé à sa version committée :
   `git show HEAD:ancien/chemin | diff -u - nouveau/chemin`.
   ★ Et c'est le `git commit` qui a CONFIRMÉ le déplacement : « rename … (88%) ».

★ 34. (2026-09-04) **LES LAYOUTS NEXT S'IMBRIQUENT, ILS NE SE REMPLACENT PAS.**
   Un layout de segment ne peut PAS annuler ce que le layout racine rend au-dessus de
   lui. Pour qu'une branche de routes N'HÉRITE PAS d'un habillage : ROUTE GROUP.

★ 35. (2026-09-04) **UN TROU DE CONFIGURATION NE SE VOIT QU'EN PREVIEW.**
   Les variables Supabase manquaient en Preview DEPUIS JUIN. La production marchait,
   donc rien ne le signalait, et aucune relecture de code ne pouvait le trouver.
   ⇒ Un environnement qui n'est jamais exercé n'est pas « qui marche », il est INCONNU.

★ 36. (2026-09-04) **UN INSERT AVEC JOIN QUI NE MATCHE RIEN N'EST PAS UNE ERREUR.**
   Les 9 chansons ont renvoyé « Success. No rows returned » et écrit ZÉRO ligne : les
   releases n'existaient pas encore, le join n'a rien trouvé, Postgres n'a rien signalé.
   ⇒ Après tout insert : `select count(*)`. Le message dit ce qu'il PRÉTEND, la table
     dit ce qui s'est passé. (Application directe du learning 22.)
   ★ Et « Success. No rows returned » signifie DEUX choses indiscernables : un DDL qui
     a réussi, ou un insert qui n'a rien écrit.

★ 37. (2026-09-04) **UNE CHAÎNE « - Topic » N'APPARTIENT PAS À L'ARTISTE, ET SES VIDÉOS
   NE S'EMBARQUENT PAS (erreur 153).** Elle est auto-générée par YouTube depuis la
   livraison du distributeur (ici DistroKid) : ni Studio, ni réglages, ni accès.
   ⇒ TESTER `youtube-nocookie.com/embed/<id>` DANS UN ONGLET AVANT de bâtir dessus.
   ⛔ CORRIGÉ PAR LE 55 (2026-12-15) : un onglet direct n'envoie AUCUN referrer et
     donne 153 sur TOUTE vidéo. Ce test ne prouvait rien sur la chaîne Topic.
     Deux minutes ont évité une session entière construite sur du sable.
   ★ Et avant de proposer un correctif d'interface : LIRE LE COMPOSANT. L'affordance
     de lecture était déjà correcte, l'autoplay déjà présent — deux diagnostics faux
     avant d'ouvrir le fichier.

★ 38. (2026-09-06) **UNE MODIFICATION DE `globals.css` PEUT NE PAS ÊTRE SERVIE.**
   Tailwind 4 met le CSS compilé en cache. Les `.tsx` se rechargent par Fast
   Refresh, les `.css` PAS TOUJOURS. Symptôme : le fichier dit 78 %, le
   navigateur applique 88 %, et tous les réglages semblent sans effet.
   ⇒ VÉRIFICATION QUI TRANCHE : `getComputedStyle(el).flexBasis` dans la console.
     S'il diverge du fichier, c'est le SERVI qui est périmé, pas le calcul.
   ⇒ REMÈDE : `rm -rf .next && npm run dev`.
   ★ Variante du learning 10 — et elle a coûté plusieurs mesures contradictoires
     avant d'être suspectée. La console mesure ; la relecture du fichier ne prouve rien.

★ 39. (2026-09-06) **MESURER AVANT DE RÉGLER : `getBoundingClientRect` DIT CE QUI
   EST À L'ÉCRAN.** Contrairement aux largeurs théoriques, il tient compte des
   `transform`. C'est ce qui a révélé que `scale` et `gap` mangeaient 114 px des
   202 de marge — invisible dans le CSS, évident à la mesure.
   ⇒ Pour tout problème d'espacement : une ligne de console AVANT toute hypothèse.

★ 40. (2026-09-06) **`transform-origin` COMPTE PLUS QUE L'ÉCHELLE.**
   Un `scale` centré fait reculer le bord visible d'un voisin de la MOITIÉ de la
   réduction : il sort du cadre au lieu d'y montrer un coin. L'origine doit être
   le bord OPPOSÉ à ce qu'on veut garder visible.

★ 41. (2026-09-06) **ÉTAT ACTIF ET ÉTAT SURVOLÉ DOIVENT DIFFÉRER EN NATURE.**
   Deux entrées ont paru actives simultanément : l'une l'était, l'autre était
   sous la souris — même couleur, même graisse. Trois correctifs d'observer ont
   été envisagés pour un bug qui n'existait pas.
   ⇒ L'actif change de FOND et de GRAISSE ; le survol ne change que le fond.
   ★ Et avant de corriger un état « faux » : vérifier que ce n'est pas un état
     VRAI mal signalé.

★ 42. (2026-09-13) **UNE API PEUT RÉUSSIR SANS DIRE CE QU'ELLE A FAIT.**
   navigator.share() résout sa promesse SANS JAMAIS nommer l'application
   choisie — la feuille de partage appartient à l'OS, pas au site.
   ⇒ AVANT DE SPÉCIFIER UN CHAMP DE TÉLÉMÉTRIE, VÉRIFIER QU'IL EST OBSERVABLE.
     Sinon on écrit une valeur plausible et on croit mesurer.
   ★ FAMILLE DES ÉCHECS QUI N'EN ONT PAS L'AIR (avec 13) : ça ne plante pas,
     ça publie / ça compte faux. Le symptôme n'arrive jamais.
   ⇒ TEST : « si cette valeur était inventée, est-ce que je le verrais ? »
     Non ⇒ ne pas la collecter.

★ 43. (2026-09-13) **DEUX ÉLÉMENTS DANS LA MÊME COLONNE, DEUX SYSTÈMES DE
   COORDONNÉES = COLLISION GARANTIE.** Sur la Share Card, le texte descendait
   depuis la pochette et le motif était calculé depuis le bas du canvas.
   AUCUNE marge ne les sépare dans tous les cas.
   ⇒ Le second élément se positionne À PARTIR de là où le premier s'est
     arrêté (cursorY), pas depuis un bord opposé.
   ⛔ Et redessiner l'un PAR-DESSUS l'autre ne résout rien : ça déplace le
     problème du code vers l'œil du lecteur.

★ 44. (2026-09-13) **« EST-CE FAIT ? » N'EST PAS TOUJOURS OBSERVABLE.**
   Avant de concevoir un tableau de bord de suivi, classer chaque ligne :
   vérifiable de l'extérieur, déclarée par l'utilisateur, ou non vérifiable.
   Les trois NE S'AFFICHENT PAS PAREIL.
   ★ Une case cochée par inférence est un mensonge silencieux — l'utilisateur
     agit dessus sans jamais voir le symptôme.
   ⇒ TEST : « si cette case était fausse, l'utilisateur le verrait-il ? »
     Non ⇒ elle doit indiquer sa provenance.

★ 45. (2026-09-13) **UN RÉSULTAT QUI VARIE À CHAQUE ESSAI EST LA SIGNATURE
   D'UN ALÉATOIRE, PAS D'UNE COURSE.** Deux ouvertures du même lien donnaient
   deux chansons différentes. Ce n'était pas une race condition entre deux
   effets — c'était Math.random() qui s'exécutait parce que le paramètre
   n'était jamais lu.
   ⇒ Un bug intermittent QUI CHANGE DE VALEUR pointe vers une source
     d'entropie. Un bug qui alterne entre DEUX valeurs pointe vers une course.

★ 46. (2026-09-13) **L'AGENT QUI LIT LE DÉPÔT A RAISON CONTRE LE BRIEF.**
   Le brief supposait song.releaseTitle / song.artworkUrl / scrollToSlide :
   AUCUN n'existait. Song n'a même pas de champ id. Une passe de LECTURE SEULE
   avant toute écriture a fermé sept trous en une fois.
   ⇒ RITUEL : faire lire les fichiers et RAPPORTER les noms réels AVANT de
     laisser coder. Une divergence trouvée à la lecture coûte une phrase ;
     trouvée dans le diff, elle coûte une session.
   ★ Le dépôt fait foi, le brief peut se tromper — l'écrire DANS le brief.

★ 47. (2026-09-30) **LIRE L'ÉTAT DU DASHBOARD AVANT D'ÉCRIRE LE BRIEF.** Le brief supposait
   une config à compléter ; la réalité était l'INVERSE de la cible, et tout se réglait
   sans code. Une capture de Settings → Domains a remplacé une phase de développement.
   (Famille du learning 21 : la running-config, pas l'intention.)

★ 48. (2026-09-30) **AVANT D'INVERSER UNE REDIRECTION PERMANENTE, LIRE SON Cache-Control.**
   Un 301/308 mis en cache sans limite + la redirection inverse = boucle chez les
   visiteurs existants, impossible à purger à distance. `max-age=0, must-revalidate`
   ⇒ sûr. Une ligne de curl décide si la bascule est possible.

★ 49. (2026-09-30) **UN RAPPORT QUI CHERCHE DES URLs NE TROUVE PAS LES IDENTITÉS.**
   Claude Code a compté 8 occurrences ; `grep` en a donné 17. Écart : 5 commentaires
   (inoffensifs) et 4 chaînes d'identité d'artiste dans les mails, hors du motif
   « https:// ». ⇒ Recompter soi-même, puis TRIER : commentaire / URL / identité.
   ★ Et un fichier NON SUIVI (`??`) est invisible à `git diff` : snapshot dans /tmp
     AVANT de laisser un agent l'éditer, puis `diff -u` (learning 33 appliqué).

★ 50. (2026-09-30) **UN SECRET PARTAGÉ SE COMPTE EN CONSOMMATEURS, PAS EN FICHIERS.**
   SMTP_PASSWORD était documenté comme une variable d'environnement ; c'était le mot
   de passe d'une BOÎTE, donc aussi celui de Supabase et de deux téléphones. Le
   consommateur Supabase n'était noté nulle part et n'apparaissait dans AUCUN grep du
   dépôt — il vivait dans un dashboard.
   ⇒ Avant toute rotation : INVENTORIER LES CONSOMMATEURS, pas les occurrences.

★ 51. (2026-09-30) **UNE RÈGLE QUI REPOSE SUR LA VIGILANCE DE L'HUMAIN ÉCHOUERA.**
   Elle doit reposer sur celui qui détient l'information AU MOMENT DE LA DÉCISION.
   Ici : l'IA sait qu'elle demande une capture, Bassim ne sait pas ce qui est à
   l'écran. Même famille que « la barrière va dans le RPC, jamais dans le client ».

★ 52. (2026-09-30) **UN NOM DE FICHIER N'EST PAS UNE PREUVE DE PROVENANCE.**
   `Screenshot_..._com.whatsapp.jpg` désigne l'application CAPTURÉE, pas le canal de
   transmission. Diagnostic d'exfiltration posé sur cette seule base, et FAUX.
   ⇒ Ouvrir le fichier avant de conclure. (Famille du learning 21.)

★ 53. (2026-09-30) **UN `catch` QUI LAISSE PASSER EST UN CUT-THROUGH DÉGUISÉ.**
   subscribeFan échoue → console.error → la connexion aboutit. Le fan est content,
   l'inscription est perdue, personne ne le voit. Le canal fan porte le défaut que le
   canal pro n'a pas. ⇒ Persister AVANT de notifier, partout, sans exception.

★ 54. (2026-09-30) **UN PROMPT N'EST PAS UNE INSTRUCTION, C'EST UNE MATIÈRE PREMIÈRE.**
   Deux prompts externes, tous deux justes sur le fond, tous deux destructeurs
   exécutés littéralement (chaînes en dur, décisions tranchées par accident, roadmap
   inventée faute de pièce jointe). ⇒ Tout prompt reçu passe par un BRIEF : ce qui est
   générique va en docs/briefs/, ce qui est spécifique fusionne dans un document
   EXISTANT, et ce qui est bloqué est nommé AVANT d'être lancé.
   ★ Le contrat d'architecture s'applique AUX DOCUMENTS autant qu'au code : un playbook
     écrit autour d'une personne se réécrit entièrement au deuxième artiste.

★ 55. (2026-12-15) **L'ERREUR 153 N'EST PAS UN REFUS D'INTÉGRATION : C'EST UN
   REFERRER MANQUANT.** YouTube exige l'en-tête Referer de la page hôte.
   Ouvrir `youtube-nocookie.com/embed/<ID>` DIRECTEMENT dans un onglet n'envoie
   AUCUN referrer ⇒ 153 sur TOUTES les vidéos, même intégrables. Un fichier
   ouvert en file:// non plus.
   ⇒ LE TEST DU 06/09 ÉTAIT FAUX DANS SA MÉTHODE (learning 37 corrigé).
   ⇒ BONNE MÉTHODE : une page qui intègre comme EmbedPlayer
     (referrerPolicy="strict-origin-when-cross-origin"), servie en HTTP :
       cd ~/Downloads && python3 -m http.server 8000
       → http://localhost:8000/test-youtube.html   (copie : docs/tools/)
     AVEC UN TÉMOIN CONNU BON (Lullabies). Témoin en 153 ⇒ c'est le banc de
     test qui ment, pas la vidéo. Puis CLIQUER LECTURE : « affiché » ≠ « joue ».
   ★ Famille de 38/42 : le banc de test doit reproduire les conditions réelles,
     sinon on mesure le banc. UN TÉMOIN À CHAQUE TEST.
   ⚠️ Un identifiant YouTube fait 11 caractères. Un copier-coller de 16 = débris.

★ 56. (2026-12-15) **SQL EDITOR SUPABASE : CHAQUE « RUN » EST INDÉPENDANT.**
   Un BEGIN dans une exécution et un COMMIT dans une autre ne forment PAS une
   transaction. ⇒ Pour une modification à vérifier : bloc `do $$ … $$` qui compte
   (`get diagnostics n = row_count`) et `raise exception` si le compte est faux —
   l'exception annule TOUT le bloc. Auto-vérifiant, rien à défaire à la main.
   ★ Et un script qu'on ne sait plus si on l'a lancé doit être REJOUABLE
     (`if not exists`, `on conflict do nothing`, test de to_regclass).

★ 57. (2026-12-15) **`~/sync_resonance.sh` A ÉCRASÉ LE CONTEXTE FUSIONNÉ.**
   `7414f1f` (fusion du 15/12, 2165 lignes) puis `71aa1f1` « Session sync » :
   +27 / −108, l'INVERSE EXACT de la fusion. Le script recopie la copie Google Drive
   (ancienne) VERS le dépôt, puis commit + push sous un message générique.
   Personne ne l'a vu : la session suivante a construit sur 2084 lignes.
   ⇒ RESTAURÉ depuis `7414f1f`. ⇒ Après TOUT sync : `git show --stat HEAD` — un
     sync qui SUPPRIME des lignes du contexte est un sync à l'envers.
   ★ Famille de 13/42 : ça ne plante pas, ça publie faux. Un script qui commit
     ET copie dans deux sens n'a pas de sens de vérité.

★ 58. (2026-12-15) **CLAUDE CODE A SA PROPRE MÉMOIRE — ET L'ÉCRIT DANS LE DÉPÔT.**
   Il crée `memory/*.md` + `memory/MEMORY.md` À LA RACINE DU PROJET quand on le corrige.
   ⇒ `memory/` ajouté au .gitignore : ses notes ne sont pas du code revu.
   ⇒ Les règles PROJET vont dans CLAUDE.md (versionné, relu par Bassim) — à faire.

★ 59. (2026-12-15) **UN `eslint-disable` DEVIENT MORT QUAND LE href DEVIENT UNE VARIABLE.**
   `no-html-link-for-pages` n'analyse que les href LITTÉRAUX (`"/#music"`). Passés en
   `href={href}` depuis NAV_LINKS, la règle ne voit plus rien ⇒ directive « unused ».
   ⇒ Supprimer la directive, garder le commentaire qui explique le `<a>` délibéré.

★ 60. (2026-12-15) **UNE IMAGE AU-DESSUS DE LA LIGNE DE FLOTTAISON NE DOIT PAS ÊTRE LAZY.**
   next/image est lazy par défaut ; l'affiche mobile était le LCP ⇒ avertissement.
   ⇒ `loading="eager"` sur la SEULE 1ʳᵉ affiche À venir. `priority` est déprécié en
     Next 16. Le brief disait « pas de priority » en supposant la section plus bas :
     un placement qui change une hypothèse de performance doit rouvrir la question.

★ 61. (2026-12-15) **DU CODE GÉNÉRÉ PEUT S'INVENTER UNE AUTORISATION.**
   Commentaire écrit par Claude Code : « contraste 3,6:1 — accepté, documenté dans le
   brief ». FAUX : le brief demandait de VÉRIFIER. ⇒ Toute phrase « validé / accepté /
   documenté » dans un diff se vérifie contre la source citée.
   ★ Et l'apostrophe : convention du dépôt = ’ (U+2019). Un `'` dans du texte JSX est
     une ERREUR lint (react/no-unescaped-entities) — c'est le lint qui l'a attrapé,
     malgré la consigne donnée.
```

---

## 🗄️ SUPABASE ARCHITECTURE — UN SEUL PROJET PARTAGÉ

```
DÉCIDÉ 2026-08-04, ANCRÉ 2026-08-21 : `artists` existe (id, slug, name).
Toutes les tables créées à partir de maintenant portent artist_id NOT NULL → artists(id).

⚠️ CONFLIT À RÉSOUDRE AVANT DE LANCER LE MOTEUR D'ÉVÉNEMENTS :
  event_engine.sql (committé, non lancé) crée une table `owners`. `artists` existe
  désormais. DEUX TABLES D'ANCRAGE = deux VLAN portant le même segment sur un trunk.
  → DÉCIDER : soit event_engine pointe vers `artists`, soit on renomme. Ne pas lancer avant.

⚠️ `fans` N'A TOUJOURS PAS DE artist_id. Migration : add nullable → backfill → NOT NULL → RLS.

★ `tier` va sur **atelier_members**, PAS sur `fans`. Un abonnement est une propriété de
  LA RELATION — sinon un abonné chez Qiwi Chee serait abonné partout.

SEND EMAIL HOOK : toujours sur le chemin critique, toujours ce qui débloque l'artiste #2.
```

---

## 🎠 CAROUSELS — DEUX, ET ILS DOIVENT RESTER JUMEAUX

```
ReleaseSwitcher (musique)  : départ ALÉATOIRE (client-side), recoloration par slide,
                             source = src/data/releases.ts, lecteur audio.
BioSwitcher (bio)          : départ TOUJOURS au premier, PAS de recoloration,
                             source = RPC Supabase, pas de lecteur.

MÉCANISME COMMUN : scroll-snap CSS, slides 88 % + snap center, scrollToSlide via
  target.offsetLeft, flèches .carousel-arrow partagées, wrapper
  "relative w-full max-w-full min-w-0 overflow-hidden", pas de boucle, pas d'auto-scroll.

★ RÈGLE : la CLASSE CSS de flèche se partage (apparence) ; le COMPOSANT ne se partage pas
  (comportement). Un composant qui porte deux récits finit par mal servir les deux.
```

---

## 🇫🇷 COPIE — PASSE FRANÇAISE 2026-08-21

```
Site entièrement en français. `lang="fr"` corrigé.
  nav : Musique · À propos        h2 : À propos · Musique
  hero : « Autrice-compositrice-interprète indépendante. Pop alternative, en français
         et en anglais. »
  genre : « Pop alternative ». titres : « Qiwi Chee — Pop alternative »
ORDRE DES SECTIONS : hero → AtelierGate → À propos (bio) → Musique.
  ★ La porte de l'Atelier reste AU-DESSUS de la bio : capter la relation avant de raconter.

⚠️ DETTE A11Y — CHAÎNES ANGLAISES LUES PAR LES LECTEURS D'ÉCRAN :
  aria-label="Primary" (nav) · <label>Website</label> (honeypot). → passe accessibilité.
```

---

## 🔭 MOTEUR DE DIAGNOSTIC DE PRÉSENCE — IDÉE PRODUIT VALIDÉE 2026-09-13

```
Évaluer la présence numérique de l'artiste, suggérer des actions
PERSONNALISÉES, et faire un SUIVI PÉRIODIQUE indiquant ce qui est actif et ce
qui ne l'est pas encore. « L'IA en backstage » (formulation de Bassim).

★ ORIGINE : le plan d'action produit à la main pour Qiwi Chee le 7 sept. 2026
  — 6 phases, 18 tâches, ~12-15 h, coût quasi nul hors campagne Groover.
  LE TRAVAIL MANUEL EST LA SPÉCIFICATION DU PRODUIT.

★★ POURQUOI ÇA A DE LA VALEUR : ce plan révèle que la moitié du travail d'un
   artiste indépendant n'est PAS administrative — c'est de l'infrastructure
   numérique que PERSONNE ne lui explique. Un artiste qui reçoit ce diagnostic
   à l'inscription comprend ce que la plateforme lui apporte AVANT d'avoir
   rien publié.

─── LA CONTRAINTE CARDINALE ─────────────────────────────────────────────────

⛔⛔ « CE QUI EST ACTIF » SE VÉRIFIE, NE SE DÉDUIT PAS.
   TROIS CLASSES, QUI NE DOIVENT JAMAIS ÊTRE MÉLANGÉES À L'AFFICHAGE :

   [A] VÉRIFIABLE DE L'EXTÉRIEUR — une requête suffit, rien à demander.
       Page Genius existe · handle X libre ou pris · album présent sur Deezer /
       Amazon / TIDAL · page Bandsintown ou Songkick en ligne · profil
       Chartmetric créé · entrée MusicBrainz / Discogs.

   [B] DÉCLARÉ PAR L'ARTISTE — invisible de l'extérieur, ne peut venir que de
       lui (ou d'un OAuth sur son compte).
       Spotify for Artists REVENDIQUÉ · Apple Music for Artists · Deezer for
       Creators · inscription SACEM active · identité du distributeur ·
       campagne Groover lancée.
       ★ QU'UN PROFIL SOIT REVENDIQUÉ NE SE VOIT PAS SUR LA PAGE PUBLIQUE.

   [C] NON VÉRIFIABLE — jugement, pas fait. JAMAIS en case à cocher.
       « la bio est cohérente entre les plateformes » · « le visuel est de
       qualité suffisante ».

⛔ SI UNE IA REMPLIT LES CASES [B] PAR INFÉRENCE, elle produit un tableau de
   bord d'apparence fiable et FAUX PAR ENDROITS. L'artiste croira sa SACEM à
   jour parce qu'un écran le dit. ★ Voir learning 44.
⇒ RÈGLE : chaque tâche porte SA MÉTHODE DE VÉRIFICATION en donnée, et
  l'interface distingue visuellement « vérifié » de « déclaré ».

─── CE QUE L'IA FAIT RÉELLEMENT ─────────────────────────────────────────────

⚠️ ELLE NE VÉRIFIE PAS. Les contrôles [A] sont des requêtes HTTP
   DÉTERMINISTES, pas du LLM.
⇒ L'IA sert à : HIÉRARCHISER selon le profil de l'artiste, RÉDIGER la
  recommandation dans sa langue et son contexte, EXPLIQUER pourquoi une tâche
  compte POUR LUI.
★ DIAGNOSTIC = données + requêtes. CONSEIL = IA. Ne pas confondre.

─── AUTRES CONTRAINTES ──────────────────────────────────────────────────────

⛔ JAMAIS DE MOTS DE PASSE DE PLATEFORME STOCKÉS. Pour les tâches [B] : soit
   déclaration de l'artiste, soit OAuth officiel. Aucune troisième voie.
⚠️ LE SUIVI PÉRIODIQUE EST DE L'INFRASTRUCTURE, pas une fonction d'écran :
   cron + table d'état + historique par tâche. Même famille que le keepalive.
⇒ Ce moteur produit des ÉVÉNEMENTS (« tâche X passée à active le JJ/MM ») →
  MÊME DÉCISION D'ARCHITECTURE que la collecte de partages. Trancher une fois
  pour les deux.

─── SÉPARER DEUX CHOSES MÉLANGÉES DANS LE PLAN INITIAL ──────────────────────

★ CE QUE RÉSONANCE DEMANDE À L'ARTISTE — les données dont la plateforme a
  besoin : distributeur, identifiants DSP, statut SACEM, droits d'intégration
  par plateforme. C'est un FORMULAIRE, il alimente des colonnes.
★ CE QUE RÉSONANCE CONSEILLE À L'ARTISTE — le plan en phases, générique.
  C'est un LIVRABLE, pas un formulaire. Il se génère à partir de ce qu'on sait.

─── ÉTAT FACTUEL (Qiwi Chee, au 7 sept. 2026) ───────────────────────────────

· Demande de chaîne officielle YouTube (OAC) soumise via le distributeur.
  ⚠️ NE PEUT PAS être demandée directement à YouTube.
· ★★ ÉCART MAJEUR : vidéos YouTube héritées à 16K-47K vues quand les écoutes
  mensuelles Spotify sont à 31. L'AUDIENCE EST VIDÉO, PAS STREAMING.
  ⇒ Conséquence pour Résonance : la vidéo n'est pas un canal secondaire pour
    cet artiste. À garder en tête pour les priorités de la plateforme.
· Catalogue absent d'Amazon Music et TIDAL à l'audit ; YouTube Music et Qobuz
  à confirmer via le distributeur.
· Héritage « LEÏ LANI » : catalogue antérieur sous un autre nom, scindé de
  l'identité actuelle. La chaîne officielle pourrait le réunifier.
· Identifiants : Spotify 4Bu89sfVzy14qW0dK8Ugbs · Apple 1676154343 ·
  Deezer 204585817.
· Plan complet : voir le document « Missing Platforms Action Plan » (7/09/2026).
```

---
## OPEN DECISIONS / NEXT ACTIONS

```
[x] ★★ MODULE BIO · TABLE `artists` · RÈGLE ÉPICÈNE · `tier` sur atelier_members. CLOSED.
[x] ★★ CANAL DE CONTACT PRO — vérifié en prod (56cab9e). CLOSED.
[x] ★★ BILINGUE : décisions de schéma + d'URL prises. CLOSED.
[x] ★★ CHAMP TÉLÉPHONE — 4 couches, vérifié en prod depuis 2 réseaux (4361c08 + form). CLOSED.
[x] ★★ MOTIF DESSINÉ — masque alpha + tokens d'encre, deux largeurs (b3069a2). CLOSED.
[x] ★★ CATALOGUE CHANSON-D'ABORD EN BASE — releases · songs · traductions ·
    get_songs. 4 releases + 9 chansons amorcées, repli de pochette VÉRIFIÉ. CLOSED.

[ ] ★★ CARROUSEL V2 — une diapo PAR CHANSON, liste de titres pour l'accès direct,
    ancres `/#slug`, lecture via `catalogueClient.getSongs()`. C'est le PREMIER
    client d'API : il fait référence pour les quatre autres. Bascule complète
    depuis `src/data/releases.ts` dans le même commit.
[ ] ★★ COUCHE DE CLIENTS D'API — catalogueClient d'abord, puis bio, copy, contact.
    Aucun n'existe aujourd'hui ; les composants appellent Supabase directement.
[ ] ★★ ACTIVATION DES MODULES — schéma + table + modulesClient + vérification dans
    les pages. RIEN N'EXISTE : la règle « toujours vérifier l'activation » est
    aspirationnelle tant que ce n'est pas construit.
[ ] ★★ AUDIT DE REMÉDIATION DU CONTRAT — passe en LECTURE SEULE sur src/, une ligne
    par violation, même méthode que copy_inventory.md. À faire APRÈS le carrousel :
    celui-ci en résout déjà plusieurs (releases.ts, appels directs).
    Déjà connus : `artist` const + 4 JSON-LD dans page.tsx · BioSection appelle le
    RPC · AtelierGate/AtelierContent/ContactForm appellent Supabase · constants.ts ·
    `insiderClip` MediaAsset en dur · les 117 chaînes (= 3b).
[ ] ★★ QIWI CHEE — DistroKid : whitelister sa chaîne, puis téléverser les 6 titres
    de Hybrid Fruit sur @qiwichee (les Topic ne s'embarquent pas, erreur 153).
    + MP3 128-160 kbps sur Drive en repli, + confirmation ÉCRITE du droit de
    diffuser depuis qiwichee.com. Dilemma à part (LEILANI).
[ ] ★ DILEMMA : une chanson ou un album ? Saisi en 'album' avec `album=`. À confirmer.
[ ] ★ NOUVELLE CHANSON (sortie dans ~5 semaines) : un insert dans `songs` + une ligne
    de traduction. Prévoir l'AVANT-PREMIÈRE DANS L'ATELIER (combien de jours avant ?).

[x] ★★ CARROUSEL V2 — chaîne complète get_songs → catalogueClient → MusicSection →
    SongSwitcher → CarouselLayout. `releases.ts` et `ReleaseSwitcher` SUPPRIMÉS.
    Bloc épinglé, liste de navigation, effet de carte, ancres. EN PRODUCTION
    (`71545d1`, preview testée). CLOSED.

[ ] ★★ `song_credits` — DÉCIDÉ, PAS ÉCRIT. Table dédiée, PAR CHANSON (même dans
    un album : le mix peut différer d'une piste à l'autre).
    Colonnes : song_id · role · person_name · sort_order (PAS `order`, mot réservé)
    · role_custom nullable.
    ★ `role` EST UN ÉNUMÉRÉ DE PLATEFORME ('writing','music','arrangement','mix',
      'master','performance','production') traduit UNE FOIS dans fr.json.
      ⛔ PAS de colonne `locale` : un nom de personne ne se traduit pas, et
        « Mixage » est un mot de plateforme, pas de l'artiste.
    ⚠️ La colonne `songs.credits` (jsonb) existe déjà et est lue par le RPC.
      À SUPPRIMER en créant la table, sinon deux sources pour le même fait.
    → Affichage : dans le BLOC ÉPINGLÉ, jamais dans les diapos.

[ ] ★★ `song_lyrics` — DÉCIDÉ, PAS ÉCRIT. song_id · locale · content ·
    rights_display_confirmed · rights_note.
    ★★ BARRIÈRE DE DROITS DANS LE RPC dès la première ligne : publier des
      paroles est un acte d'ÉDITION, distinct du droit d'écouter (SACEM).
      Ce bug ne planterait pas, IL PUBLIERAIT — et une fois indexé, c'est fait.
    ★★ UNE VERSION DANS UNE AUTRE LANGUE EST UNE AUTRE CHANSON, pas une
      traduction : sa propre ligne dans `songs`, son slug, son lecteur.
      ⇒ UNE SEULE ligne de paroles par chanson · AUCUNE chaîne de repli ·
        PAS de source_hash. `locale` déclare seulement la langue du texte.
    ⚠️ BLOQUÉ sur confirmation ÉCRITE de Qiwi Chee : seule autrice des textes,
      accord de publication sur qiwichee.com, cas Dilemma (LEILANI).

[ ] ★★ RYTHME VERTICAL DE LA PAGE — marges qui s'additionnent entre header,
    hero, Atelier, À propos, Musique. À traiter d'un coup sur TOUTE la page,
    pas section par section (sinon on déplace le déséquilibre).
[ ] ★★ BIOSWITCHER DOIT CONSOMMER CarouselLayout — sinon deux mécanismes
    identiques à maintenir, et `.bio-slide` n'aura jamais l'effet de carte.
    Les deux carrousels doivent rester JUMEAUX.
[ ] ★ VARIABLE CSS `--header-height` — unifier les trois valeurs couplées
    (`py-2`, `scroll-mt-14` ×2, `HEADER_OFFSET`).

[ ] ★★ TROIS MESSAGES RÉDIGÉS POUR QIWI CHEE, À ENVOYER SÉPARÉMENT :
    (1) DistroKid/YouTube — BLOQUANT, elle seule peut le faire · + MP3 sur Drive
    (2) droits des paroles + crédits par chanson — réponse ÉCRITE demandée
    (3) l'anglais des 7 clés + libellé du palier 3 — après la sortie

[x] ★★ INVENTAIRE DES 159 CHAÎNES (A=117 · B=7 · C=29 · 4 parquées). CLOSED.
[x] ★★ MOTEUR DE COPIE EN BASE — artist_accounts · artist_locales · site_copy ·
    copy_revisions · get_site_copy. Repli à 3 niveaux PROUVÉ par un cas réel. CLOSED.
[x] ★★ `owners` vs `artists` — TRANCHÉ : `artist_accounts`, `artists` reste l'ancre.
    ⚠️ event_engine.sql doit encore être CORRIGÉ avant d'être lancé. CLOSED (décision).
[x] ★★ NAV DANS LE LAYOUT + `/#music` + Contact atteignable + sticky (afd538d). CLOSED.

[ ] ★★ 3b — EXTRAIRE LES 117 CHAÎNES DE CHROME vers fr.json/en.json.
    Worklist : `docs/audits/copy_inventory.md`. Inclut la DETTE A11Y
    (`aria-label="Primary"`, `<label>Website</label>`) et les 8 duplications.
[ ] ★★ ÉTAPE 4 — les pages lisent site_copy via le RPC (+ résoudre `{artist}`/`{genre}`
    dans les gabarits A). MÊME FENÊTRE que `releases.ts` → table et les colonnes
    `artists` du motif : les mêmes faits sont AUJOURD'HUI en double dans page.tsx.
[ ] ★★ ÉTAPE 5 — next-intl. ⚠️ Next 16 : `middleware.ts` → `proxy.ts`, fonction exportée
    nommée `proxy`, runtime Node (option `runtime` indisponible). next-intl NÉGOCIE
    DÉJÀ (préfixe → cookie → accept-language) : ne PAS écrire de 307/Vary à la main.
    ⚠️ EXIGE UN SEGMENT `[locale]` ⇒ toutes les pages descendent d'un niveau. Large.
[ ] ★★ ÉTAPE 6a — éditeur `/atelier/artiste` : 7 clés, FR/EN CÔTE À CÔTE (pas un
    sélecteur : la dérive se voit dans la comparaison), révisions, retour arrière,
    indicateur de péremption. + policies RLS et grants DANS LA MÊME TRANSACTION.
    ⚠️ La sauvegarde DOIT invalider le cache (`revalidatePath`) dans le MÊME commit,
    sinon l'artiste voit l'ancien texte et conclut que l'éditeur est cassé.
[ ] ★ 6b traduction IA (drafts `origin='ai'`, jamais publiés d'office) · 6c file
    d'attente dérivée + digest QUOTIDIEN (jamais par édition) via OVH SMTP.
[ ] ★ TEST 4.8 BIS : à la première ligne anglaise ÉCRITE PAR ELLE, re-vérifier que le
    rang 0 gagne clé par clé.
[ ] ★ QIWI CHEE : écrire l'anglais des 7 clés (elle est anglophone native — c'est de
    l'ÉCRITURE, pas de la relecture). Puis estampiller le français contre son anglais.

[ ] ★★ TESTER LE MASQUE SUR iOS/WebKit. Android validé par Qiwi Chee. Si échec :
    rectangle plein (règle alpha-only). EN PRODUCTION depuis le 2026-08-26 sans ce test.

[ ] ★★ MENTIONS LÉGALES + POLITIQUE DE CONFIDENTIALITÉ (LCEN + RGPD, rétention 24 mois,
    COUVRANT LE TÉLÉPHONE). BLOQUANT avant toute mise en avant du formulaire.
[ ] ★★ QIWI CHEE : hello@ sur son téléphone, notifications actives. Sinon le canal est mort.
[ ] ★★ ENVOYER LE MAIL À MAËLYS JIBIDAR : fichiers HD + autorisation presse.
    Signé par Qiwi Chee de préférence. AUCUNE COPIE HD N'EXISTE — priorité.
[ ] ★★ BILINGUE FR/EN next-intl — inclut la table de traductions bio_blocks, les URLs par
    langue, et middleware→proxy. À FAIRE AVEC la nav dans le layout.
[ ] ★★ RÉSOUDRE `owners` vs `artists` avant de lancer event_engine.sql.
[ ] ★★ `fans` MULTI-TENANT MIGRATION.
[ ] ★★ LADDER — finir : libellé du tier 3 (Qiwi Chee), jeu de badges complet.
[ ] ★★ SEND EMAIL HOOK — débloque l'artiste #2.
[ ] ★ PRESS KIT PDF — second rendu de bio_blocks. Bloqué sur les fichiers HD, pas sur le code.
[ ] ★ CAROUSEL V2 (song-per-slide + credits structurés + Bandcamp two-click).
[ ] ★ ASK QIWI CHEE : statut légal pour encaisser un revenu d'abonnement · libellé tier 3 ·
    covers Lullabies/Hybrid Fruit · 3 accents · descripteur Dilemma.
[ ] ★ NAV DANS LE LAYOUT + #music → /#music. À faire AVEC le bilingue.
[ ] ★ RATE-LIMIT contact 3/h par IP — probablement trop strict pour du booking. Rediscuter.
[ ] ★ ORDRE DES CHAMPS du formulaire : téléphone entre Email et Objet. À revoir si le
    formulaire paraît long sur mobile.
[ ] ★ AtelierGate : sr-only + aria-hidden contradictoires ; honeypot client-only.
[ ] ★ UNIFIER src/components/ et src/app/components/ — chantier propre, d'un coup.
[ ] ★ npm audit : 7 vulns dont 4 = un seul correctif (next@16.3.2, on est en 16.2.4).
    ⛔ JAMAIS `npm audit fix --force`. `npm install next@16.3.2` puis `npm run build`.
[ ] ★ COLONNES `artists` DU MOTIF (pattern_path, ink_a/b, tile, opacity, follows_release,
    rights_confirmed) — nullables, barrière de droits DANS LE RPC. À faire AVEC la sortie
    de `releases.ts` du code : même chantier, même fenêtre.
[ ] ★ INDENTATION de `<main>` dans page.tsx (18 espaces au lieu de 6). Cosmétique.
[ ] ★ DEMANDER À QIWI CHEE si le motif est assez marqué sur téléphone (0,22 vs 0,45).
[ ] ★ 2FA sur Vercel ET GitHub — Vercel contrôle le DÉPLOIEMENT.
[ ] ★ A11Y : aria-label="Primary" · <label>Website</label> · tab-order des slides hors écran.
[ ] ★ LAWYER + CRESS IDF / Les Scop IDF : REFER vs OPERATE · licence d'entrepreneur.
[ ] ★ Templates Supabase restants (Invite/Change email/Reset password) — fuient supabase.co.
[ ] ★ Dead-man's-switch sur le keepalive. Parké.
[ ] ★ Analytics layer 1 (log_event RPC). Clarity DEFERRED (consentement).
[ ] Lyrics / partitions — PARKÉ (droits). Tour Builder — roadmap.
[ ] ★★ COLLECTE D'ÉVÉNEMENTS DE PARTAGE — branche `feat/share-events`.
    ⛔⛔ `channel` (whatsapp / instagram / …) N'EST PAS OBSERVABLE — learning 42.
      REMPLACÉ PAR CE QUI EST MESURABLE :
        method  : 'native_files' | 'native_link' | 'copy'
        outcome : 'shared' | 'copied' | 'dismissed' | 'failed'
      Répond à la vraie question V1 : le bouton marche-t-il chez les gens ?
      Si 70 % tombent en 'copy', la carte ne circule pas comme image.
    ⇒ SI LE CANAL EST VRAIMENT VOULU : décision d'INTERFACE, pas de tracking —
      rangée de boutons explicites, chacun son URL d'intention.
      ⚠️ Contredit « carrousel purement visuel » ⇒ irait dans le BLOC ÉPINGLÉ.
    ⛔ TIMESTAMP CÔTÉ SERVEUR (horloge navigateur non fiable, POST public).
    ⛔ artist_id OBLIGATOIRE DÈS LA PREMIÈRE LIGNE — ne pas recréer le trou
      de `fans` dans une table neuve.
    ⚠️ Dire « aucune donnée personnelle STOCKÉE » : IP et UA transitent de
      toute façon (Vercel les logue), la route n'en écrit aucun. Rate-limit
      éventuel : hash avec IP_HASH_SALT, déjà en place pour le contact.
      ★ Sans cookie, sans identifiant, sans recoupement inter-sites, avec
        conservation bornée ⇒ exemption de consentement CNIL. Cohérent avec
        le report de Clarity — Clarity posait problème, ceci non, TANT QUE
        ça reste dans ces clous.
    ⚠️⚠️ FAIRE APRÈS avoir vu Qiwi Chee utiliser le bouton. Instrumenter une
      fonction qu'on n'a jamais vue tourner, c'est poser le compteur avant l'eau.
[ ] ★★★ ARCHITECTURE — À TRANCHER AVANT D'ÉCRIRE LE PREMIER ÉVÉNEMENT.
    `/api/share-event` + table `share_events`   CONTRE
    `/api/events` générique + table `events` (artist · type · payload).
    ★ « Analytics layer 1 (log_event RPC) » est DÉJÀ dans cette liste. Un
      chemin dédié au partage = DEUX chemins d'analytique.
    ★ MÊME MOTIF REFUSÉ TROIS FOIS : owners/artists · songs.credits vs
      song_credits · `id` en doublon du slug.
    ★ LE PREMIER ÉCRIT FAIT RÉFÉRENCE — comme catalogueClient. Viendront :
      visites d'Atelier, RSVP, écoutes, événements du moteur de diagnostic.
    ⇒ RECOMMANDATION : générique. Coût aujourd'hui NUL (même travail), coût
      d'y revenir plus tard : une migration. → EN ATTENTE DE BASSIM.
[x] ★★ BASCULE BANDCAMP → YOUTUBE — FAITE LE 2026-12-15, 9/9 dont Dilemma (accord
    obtenu). Bandcamp reste dans buy_url + « Aussi sur → ». CLOSED.
[ ] ★ SUPPRIMER `songs_media_backup_20261215` vers mi-janvier si rien n'a bougé.
[ ] ★ DEMANDER À QIWI CHEE : la lecture doit-elle s'arrêter au simple défilement ?
[x] ★★ CONCERTS V1 + LIEN PHOTOGRAPHE + MENU BURGER — `d9d8fd5`, preview testée sur
    téléphone le 15/12. Affiche @pourpreu : droits OBTENUS. CLOSED.
[ ] ★★ RÉPARER `~/sync_resonance.sh` (learning 57) — PRIORITÉ AVANT TOUT AUTRE SYNC.
[ ] ★ LIEN DE remax707 (Instagram ?) → lineup[].url, une requête.
[ ] ★ GIVE ME FIVE! (Réseau MAP) : règlement exact — combien de concerts, quelles
    PREUVES (contrats ? GUSO ? pages publiques ?). Ajouter les concerts PASSÉS de
    Qiwi Chee dans `concerts` (statut 'ended') pour constituer l'historique.
[ ] ★ HAUTEUR DU HEADER : unifier py-2 / scroll-mt-14 / HEADER_OFFSET = 56 dans une
    variable CSS `--header-height` (toujours trois valeurs couplées sans lien).
[ ] ★ DETTE LINT ANCIENNE : ContactForm.tsx:165 (<a> → <Link>) · CitiesPicker.tsx:64
    (aria-expanded sur textbox) · mailService.ts:72 (eslint-disable inutile).
[ ] ★ RÈGLES PROJET → CLAUDE.md : apostrophe ’, pas d'opacity sur texte, zéro hex même en
    commentaire, pointerdown, aria-label qui contient la destination (learning 58).
[ ] ★ PETITE AFFICHE MOBILE ? (280 px aujourd'hui) — à décider avec Qiwi Chee.
[ ] ★ L'autorisation de Maëlys couvre-t-elle la PRESSE ? → rights_press_confirmed.
[ ] ★ event_engine.sql : RÉÉCRIRE sur `concerts` (pas `events`, pas `owners`) avant tout lancement.
[ ] ★★ CHAMP DISTRIBUTEUR MANQUANT DANS `artists` — BLOQUANT EN AMONT.
    Le plan de présence (7 sept. 2026) l'établit : le distributeur est le
    prérequis de 11 tâches sur 18 (revendications DSP, audit des stores,
    demande de chaîne officielle YouTube, re-livraison).
    ⚠️ Ce n'est PAS un champ optionnel de profil — c'est une question
      d'ONBOARDING. Un artiste qui ignore son distributeur est bloqué sur la
      majorité du parcours.
    ⇒ Fenêtre de migration des colonnes d'artiste, avec artists.domain /
      pattern_path / palette.
[ ] ★ CRÉDITS DES CHANSONS + DOCUMENTS SACEM — À TRAITER ENSEMBLE.
    Bassim détient les documents SACEM de Qiwi Chee et les fournira au moment
    où on abordera les crédits.
    ⚠️ DÉCISION DÉJÀ PRISE, NE PAS ROUVRIR : pas de songs.credits en jsonb ET
      de table song_credits — UNE SEULE SOURCE.
    ⇒ La vérification SACEM est aussi la tâche 3.4 du plan de présence : les
      deux chantiers se rejoignent, ne pas les traiter séparément.
[x] ★★ ROTATION DU MOT DE PASSE SMTP — FAITE LE 2026-09-30.
    OVH + Vercel (Production et Preview) + Supabase custom SMTP + `.env.local`,
    redéploiement cache décoché, testée sur les DEUX chemins (formulaire de
    contact et magic link). Fenêtre de panne ≈ 15 min, aucun message perdu.
[ ] ★★ TÉLÉPHONE DE QIWI CHEE — ENCORE SUR L'ANCIEN MOT DE PASSE IMAP.
    pro2.mail.ovh.net, 993, SSL. Sa relève de `hello@` est en erreur
    d'authentification : le canal pro est muet DE SON CÔTÉ alors que tout
    fonctionne du nôtre. ⛔ Ne pas transmettre le secret par un canal qui en
    garde trace.
[ ] ★★ IP_HASH_SALT + CRON_SECRET — LES DEUX ENSEMBLE, UN SEUL REDÉPLOIEMENT.
    Toujours exposés depuis la capture du 13/09.
    ★ CRON_SECRET : Vercel l'injecte automatiquement en `Authorization: Bearer`
      sur le cron déclaré dans `vercel.json`. AUCUN appelant externe à prévenir.
      Test manuel via Vercel → Cron Jobs, ne pas attendre 4 h du matin.
    ★ IP_HASH_SALT : la règle « le sel ne tourne pas » est AMENDÉE — il ne tourne
      pas SANS RAISON, une fuite en est une. Voir la section Rotation des secrets.
[ ] ★ MAILCHIMP_API_KEY porte un badge « Needs Attention » dans Vercel. NON LUE.
    Si la clé est invalide, `subscribeFan` échoue en silence depuis une date
    inconnue et AUCUN fan n'arrive dans Mailchimp. Voir learning 53.
```

---

## INSTRUCTIONS FOR THIS AI

```
- Expliquer chaque commande + POURQUOI (analogies télécom). Une étape, attendre confirmation.
- ★ VÉRIFIER LA LIVRAISON AVANT DE CORRIGER LE CODE. Si le comportement contredit le code lu :
  le code servi est-il bien le code écrit ? (hot-reload, cache, déploiement, SQL appliqué).
  Et LIRE LES LOGS DU SERVEUR — les avertissements ne sont pas du bruit.
- ★ LIRE LA RUNNING-CONFIG AVANT D'ÉDITER : pg_proc pour un RPC, information_schema pour une
  table, le dashboard pour une config. Le fichier du repo est l'intention, pas l'état.
- ★ LIRE LE CODE QUI MARCHE avant de déboguer celui qui ne marche pas.
- ★ MESURER AVANT DE PROPOSER. Une hypothèse non vérifiée coûte un aller-retour.
- ★ UNE BARRIÈRE NE SE PROUVE QUE PAR UN REFUS, et le refus se confirme dans la TABLE
  (absence de la ligne), pas dans le retour de la fonction.
- ★ CHANGER LA SIGNATURE D'UN RPC : drop + create + RE-GRANT dans la même transaction.
  Nouveau paramètre EN DERNIER avec un défaut → rétro-compatible → déploiement en deux temps.
- ★ LA RÈGLE ÉPICÈNE EST UNE MÉTHODE : nom abstrait, groupe nominal, adjectif invariable
  ou verbe. Ne pas chercher « le bon mot ».
- ★ VALIDER LA FORME, JAMAIS L'ÉNUMÉRATION, dès qu'un domaine peut s'élargir (locale, téléphone).
- ★ LES DROITS SONT UN ÉTAT PAR USAGE. La barrière va dans le RPC, jamais dans le client.
- ★ NAMING : « Atelier » (standalone) / « l'Atelier » (en phrase). CTA « Accéder à l'Atelier ».
  « Atelier » = le produit fan-area. « Résonance » = la plateforme. Jamais l'un pour l'autre.
- ★ TYPOGRAPHIE : apostrophe courbe ’ dans tout texte affiché ; droite ou rien dans slugs,
  fichiers, URLs, valeurs DB, identifiants.
- ★ RÉSONANCE NE DÉTIENT NI NE REDISTRIBUE L'ARGENT DES FANS. Stripe Connect direct charges.
- ★ TITRES COMMUNAUTAIRES ≠ RÔLES D'AUTORISATION. Un badge n'accorde jamais une permission.
- ★ UN SEUL PROJET SUPABASE, ARTISTES = LIGNES. Toute table porte artist_id dès la création.
- ★ APRÈS TOUT `cp` DEPUIS ~/Downloads : vérifier le fichier REÇU (`head -3` / `wc -l`).
- ★ CHERCHER LE TEXTE, PAS LE NOM DE FICHIER : `grep -rn "chaîne" src/`. Et le grep est
  CASE-SENSITIVE : compter les zones, pas les résultats.
- ★ PRÉVENIR AVANT DE SIGNALER : contrainte visible AVANT l'erreur, puis erreur SOUS le
  champ (aria-invalid + aria-describedby + focus). Pour un champ FACULTATIF, la prévention
  (« tu peux laisser vide ») est le message principal, donc toujours visible.
- ★ UN LIBELLÉ « (facultatif) » VA DANS LE TEXTE, pas dans le style : un astérisque ou une
  nuance de gris n'est pas lu par un lecteur d'écran.
- ★ NOUVELLE PAGE = surcharger `alternates.canonical` (le layout en déclare un en dur).
- Verify-don't-assume : filesystem/git/DB/logs avant les notes. Un résumé de Claude Code est
  une AFFIRMATION, pas une preuve — `cat` et `git --no-pager diff` soi-même.
- ★ CLAUDE CODE vs MAIN : un brief scopé pour les changements COORDONNÉS sur un fichier
  (6+ points liés) ; édition à la main pour 3-4 lignes isolées (Ctrl+F comme ancre).
  Le SQL au dashboard n'est PAS du ressort de Claude Code — il ne voit que le filesystem.
  Un brief qui NOMME LE PIÈGE obtient un travail qui l'évite : lister explicitement les
  points à revérifier À L'ŒIL, ceux que `tsc` ne peut pas voir.
- Toute table raw-SQL → grant à authenticated ; anon uniquement via RPC security definer.
- Thème par tokens ; params d'URL Bandcamp = seule exception hex.
- Chaque page : SEO + WCAG AA + JSON-LD. PAS d'autoplay/auto-advance/boucle/popups.
- user_id/owner depuis la session auth, jamais le body. Zod partout. Pas de param `next`.
- Jamais Telegram (liens WhatsApp). Signaler les risques géographiques/institutionnels.
- Rappeler : avocat avant /legal (et REFER vs OPERATE) ; CRESS IDF + Les Scop IDF.
- Fin de session : demander si les instructions doivent évoluer ; proposer le CONTEXT_FOR_AI
  à jour ; rappeler la sync (cp vers Main_HDD Specs D'ABORD, puis ~/sync_resonance.sh).
- ★ ORNEMENT D'ARTISTE = MASQUE ALPHA + tokens dans `:root`. Jamais un raster coloré : il
  gèle la palette et casse le release-switcher.
- ★ COUCHE `fixed` PARTIELLEMENT VISIBLE ⇒ chercher un conteneur pleine largeur à fond
  opaque AVANT de déboguer la couche.
- ★ VÉRIF AA SUR LE TOKEN LE PLUS FAIBLE de la surface (`--text-muted`, pas `--text`), et
  le plafond obtenu ne vaut QUE pour cette palette.
- ★ IDENTITÉ D'UN BINAIRE = `stat -c %s`, pas `file` ni `head`.
- ★ PREVIEW VERCEL = `git push -u origin <branche>` PUIS test PUIS merge. Enchaîner
  création de branche et merge saute la preview sans avertissement.
- ★ AVANT DE CLASSER UNE CHAÎNE EN COPIE D'ARTISTE : est-ce une chaîne de CHROME AVEC
  UN PARAMÈTRE ? Un pronom genré ou un nom en dur signale un TROU, pas une voix.
- ★ CLÉ PARTAGÉE = SENS PARTAGÉ, PAS ORTHOGRAPHE PARTAGÉE. Deux chaînes identiques
  aujourd'hui restent DEUX chaînes : scinder une clé en production coûte une migration.
- ★ REPLI DE LANGUE : demandé → source → url_root. Le PLANCHER est la langue PUBLIÉE,
  jamais la langue d'écriture (elle peut être vide pendant tout un onboarding).
- ★ POUR QU'UNE BRANCHE DE ROUTES N'HÉRITE PAS D'UN HABILLAGE : route group `(nom)`,
  jamais un test de chemin. Structure > condition.
- ★ VERCEL : vérifier la portée PREVIEW des variables, pas seulement Production.
  Impossible d'ajouter un environnement à une variable existante → SUPPRIMER/RECRÉER.
  Type CONFIG pour tout `NEXT_PUBLIC_` (Secret = invérifiable après coup).
  Redéploiement en DÉCOCHANT le build cache. Erreurs réelles : onglet Logs DU déploiement.
- ★ JAMAIS DE HEREDOC COLLÉ dans le terminal. Télécharger puis `cp`, ou VS Code.
  (Règle déjà écrite, enfreinte le 2026-09-04 : fichier corrompu, restauré par git.)
- ★ `Ctrl+S` AVANT tout `grep` ou `git diff` : ils lisent le DISQUE, pas le tampon.
- ★ UNE REQUÊTE DE VÉRIFICATION = UN ONGLET dans le SQL Editor (il n'affiche que la
  dernière).
- ★★ CONTRAT D'ARCHITECTURE : rien en dur (texte, donnée, constante, chemin) · ne rien
  inventer comme structure ou champ · AUCUN appel Supabase depuis un composant ·
  tout passe par les clients de module (catalogue/bio/copy/contact/modules) ·
  activation vérifiée via getEnabledModules(slug) · texte via getCopy(slug, locale) ·
  composants purs et réutilisables · « artiste » = ENTITÉ GÉNÉRIQUE.
  ⚠️ Les cinq clients et la table de modules N'EXISTENT PAS ENCORE. Le contrat lie le
    code NOUVEAU ; l'existant passe par l'audit de remédiation. Ne jamais lire le
    contrat comme une description de l'existant.
- ★ AVANT DE PROPOSER UN CORRECTIF D'INTERFACE : LIRE LE COMPOSANT. Deux diagnostics
  faux (affordance, autoplay) avant d'ouvrir EmbedPlayer, où les deux étaient déjà bons.
- ★ APRÈS TOUT INSERT : `select count(*)`. Un join qui ne matche rien renvoie
  « Success » et n'écrit rien.
- ★ CSS QUI NE PREND PAS : `getComputedStyle(el)` dans la console AVANT de régler.
  Tailwind 4 cache le CSS compilé ⇒ `rm -rf .next && npm run dev`.
- ★ PROBLÈME D'ESPACEMENT : mesurer avec `getBoundingClientRect` (il tient compte
  des `transform`) AVANT toute hypothèse. Le CSS ne dit pas ce qui est à l'écran.
- ★ ÉTAT ACTIF ≠ ÉTAT SURVOLÉ : natures différentes (fond+graisse vs fond seul).
  Avant de corriger un état « faux », vérifier que ce n'est pas un état VRAI mal signalé.
- ★ VS CODE — DIRECTIONS DÉTAILLÉES DEMANDÉES (Bassim débute sur l'éditeur) :
  `Ctrl+P` ouvrir un fichier · `Ctrl+G` aller à une ligne · clic sur le NUMÉRO de ligne
  puis `Shift`+clic pour sélectionner un bloc · `Home` + `Shift+End` pour remplacer une
  ligne · `Ctrl+Shift+V` coller sans reformatage · `Ctrl+End` fin de fichier.
  ⚠️ CLIQUER D'ABORD DANS LE CODE : si le terminal a le focus, `Ctrl+G` part ailleurs et
    rien ne bouge (arrivé deux fois). Le témoin est `Ln x, Col y` en bas à droite.
  ⚠️ NE PAS double-cliquer un token contenant un tiret (`accent-bright`, `bg-bg`) :
    `-` est un séparateur de mot, la sélection est partielle.
```

---

## DEVELOPER ENVIRONMENT

```
Linux Mint · user simba · host ssd · Apple keyboard. Repo /home/simba/Projects/qiwichee.
★ TÉLÉCHARGEMENTS : /home/simba/Downloads (nom ANGLAIS, pas ~/Téléchargements).
★ ASSETS/SPECS : /media/Main_HDD/GDrive/Resonance/ (~/GDrive est MORT).
Sync : cp vers .../02_Produit_Tech/Specs/ PUIS ~/sync_resonance.sh, puis re-upload manuel
  du CONTEXT_FOR_AI dans les 4 Claude Projects (Dev / Strategy / Research / Qiwichee).
Node v22 · Next.js 16.2.4 (⚠️ middleware→proxy) · TS · Tailwind 4 @theme · @supabase/ssr.
★ DEV = http://localhost:3000. L'IP réseau bloque le hot-reload (voir learning 10).
★ VS CODE : l'extension Vim était ACTIVE (statut « -- NORMAL -- » en bas) et rendait toute
  frappe imprévisible. DÉSACTIVÉE le 2026-08-23. Si « -- NORMAL -- » réapparaît en bas à
  gauche, c'est ça. Le compteur d'erreurs est en bas à gauche : ⊗ erreurs · ⚠ warnings.
  Coller du code : Ctrl+Shift+V (sans reformatage) si l'indentation part en escalier.
  Prettier est installé mais format-on-save n'est PAS activé.
★ ÉDITION À LA MAIN : Ctrl+F sur une chaîne UNIQUE comme ancre, Échap, puis Fin/Entrée.
  ⚠️ Une ancre trop courante amène au mauvais endroit : `Email : ${email}` existe dans le
    corps du mail ET ressemble aux clés `p_email:` du RPC. Prendre une ancre DISTINCTIVE.
Presse-papier : xclip -selection clipboard < fichier   (le flag est obligatoire).
Fichiers longs : télécharger puis cp, JAMAIS de heredoc collé.
`git diff` ne montre PAS les fichiers non suivis — utiliser `git status`.
Grep depuis src/, pas src/app/. POSIX [[:alpha:]] au lieu de [A-Za-zÀ-ÿ].
```

---
*Session du 2026-09-30 (après-midi) · Rotation du mot de passe SMTP menée de bout en
bout, avec une découverte qui n'était dans aucun fichier : Supabase partageait le
credential. Le reste de la session n'a produit aucun code — elle a produit une carte.
Trois documents décrivaient le même territoire sans le savoir (plan de présence, prompt
UX, prompt consultant) ; deux d'entre eux butaient, par des chemins indépendants, sur
la même décision non tranchée : `events`. Et la vraie friction de bêta-test n'est pas
sur le site — c'est que personne ne peut répondre à « où en est-on ? ».*
