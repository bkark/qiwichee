// TODO 3b — vers messages/fr.json quand next-intl sera câblé. UN SEUL endroit pour
// les deux sections, au lieu de deux copies dans MusicSection et ConcertsSection.
import type { ShareUiLabels } from './types'
import type { SongShareLabels } from './kinds/song'
import type { ConcertShareLabels } from './kinds/concert'

export const shareUiLabels: ShareUiLabels = {
  action: 'Partager',
  pending: 'Préparation…',
  copied: 'Lien copié',
  failed: 'Partage impossible',
}

export const songShareLabels: SongShareLabels = {
  actionAriaTemplate: 'Partager « {title} »',
  shareTitleTemplate: '{title} — {name}',
  shareTextTemplate: "J'écoute « {title} » de {name}.",
  cardReleaseKicker: 'Extrait de',
}

export const concertShareLabels: ConcertShareLabels = {
  actionAriaTemplate: 'Partager le concert du {date}',
  cardKickerTemplate: '{name} en concert',
  lineupPrefix: 'avec',
  shareTitleTemplate: '{name} en concert — {date}',
  shareTextTemplate: '{name} en concert le {date}, {venue}.',
}
