// Vue-modèle du partage. Volontairement DÉCOUPLÉ de catalogue/types.ts :
// le partage ne doit pas casser quand le catalogue gagne un champ.
// Le mapping se fait à UN seul endroit (SongSwitcher), pas ici.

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

/** Identité affichée. Générique : artiste, humoriste, conteur, cirque. */
export interface ShareIdentity {
  name: string
  /** Domaine affiché en pied de carte, sans schéma. Ex. "qiwichee.com". */
  domain: string
  /** Signature plateforme. Donnée, jamais écrite dans le composant. */
  platformWordmark: string
}

/**
 * Où pointe le lien partagé. AUCUNE valeur par défaut : rien en dur.
 * Le fragment appartient au kind (« music » pour les chansons,
 * ancre de l'article pour les concerts).
 */
export interface ShareDeepLinkConfig {
  origin: string
  /** Chemin de la page qui porte le contenu partageable. "/" aujourd'hui. */
  path: string
}

/** Chaînes communes à tous les kinds. Les chaînes propres à un kind vivent dans son fichier. */
export interface ShareUiLabels {
  /** Libellé visible — variante 'labelled' uniquement. */
  action: string
  pending: string
  copied: string
  failed: string
}

export type ShareStatus = 'idle' | 'pending' | 'shared' | 'copied' | 'failed'

/** 'icon' dans les diapos (aucun texte visible) · 'labelled' ailleurs. */
export type ShareButtonVariant = 'icon' | 'labelled'
