import type { ShareDeepLinkConfig, ShareIdentity, ShareTarget } from '../types'
import { readShareCardTheme } from '../tokens'
import { buildDeepLink, fillTemplate } from '../deepLink'
import {
  CARD_WIDTH,
  CARD_HEIGHT,
  PAD,
  CONTENT_X,
  CONTENT_W,
  loadImage,
  roundedRectPath,
  wrapText,
  drawPattern,
  drawFooter,
  canvasToPng,
} from '../canvas/primitives'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ShareableConcert {
  slug: string
  /** Calculé par concertAnchorId — même valeur que l'id de l'article sur la page. */
  anchorId: string
  title: string
  /** Libellé formaté côté serveur avec le fuseau du lieu. */
  dateLabel: string
  /** « Nom de salle, Ville ». */
  venueLabel: string
  /** Noms des artistes invités (line-up hors headliner). Vide si aucun. */
  lineupNames: string[]
  /**
   * URL de l'affiche. Null = carte typographique.
   * Présence garantie de cover_rights_confirmed en base (barrière RPC).
   */
  posterUrl: string | null
}

export interface ConcertShareLabels {
  /** aria-label du bouton, gabarit {date}. */
  actionAriaTemplate: string
  /** Kicker de la carte, gabarit {name}. */
  cardKickerTemplate: string
  /** Préfixe de la ligne line-up sur la carte (ex. « avec »). */
  lineupPrefix: string
  /** Titre passé à l'OS lors du partage natif, gabarit {name}/{date}. */
  shareTitleTemplate: string
  /** Texte passé à l'OS lors du partage natif, gabarit {name}/{date}/{venue}. */
  shareTextTemplate: string
}

// ── Deep link ─────────────────────────────────────────────────────────────────

/**
 * Ancre seule : /#concert-<slug>.
 * Les articles serveur se trouvent par défilement natif — aucun ?param= nécessaire.
 */
export function buildConcertDeepLink(
  concert: ShareableConcert,
  config: ShareDeepLinkConfig,
): string {
  return buildDeepLink(config, undefined, concert.anchorId)
}

// ── Render ────────────────────────────────────────────────────────────────────

const POSTER_BOX_H = 700
const POSTER_RADIUS = 20

export interface RenderConcertCardInput {
  concert: ShareableConcert
  identity: ShareIdentity
  labels: Pick<ConcertShareLabels, 'cardKickerTemplate' | 'lineupPrefix'>
  /** Article d'origine → palette [data-share-scope] le jour venu. */
  themeScope?: Element | null
}

export async function renderConcertCard(input: RenderConcertCardInput): Promise<Blob> {
  const { concert, identity, labels, themeScope } = input

  // Les fontes next/font se chargent en async : sans cette attente, la carte
  // se dessine dans la fonte de repli. Bug silencieux, image déjà partagée.
  if (document.fonts?.ready) await document.fonts.ready

  const theme = readShareCardTheme(themeScope)
  const poster = concert.posterUrl ? await loadImage(concert.posterUrl) : null

  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('share: contexte 2d indisponible')

  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const kicker = fillTemplate(labels.cardKickerTemplate, { name: identity.name })
  let cursorY: number

  if (poster) {
    // object-contain dans la boîte CONTENT_W × POSTER_BOX_H, centrée, coins POSTER_RADIUS.
    // Jamais recadrée : une affiche porte du texte.
    const scale = Math.min(CONTENT_W / poster.naturalWidth, POSTER_BOX_H / poster.naturalHeight)
    const renderedW = poster.naturalWidth * scale
    const renderedH = poster.naturalHeight * scale
    const posterX = CONTENT_X + (CONTENT_W - renderedW) / 2
    const posterY = PAD + (POSTER_BOX_H - renderedH) / 2
    ctx.save()
    roundedRectPath(ctx, posterX, posterY, renderedW, renderedH, POSTER_RADIUS)
    ctx.clip()
    ctx.drawImage(poster, posterX, posterY, renderedW, renderedH)
    ctx.restore()

    cursorY = posterY + renderedH + 72
  } else {
    cursorY = PAD + 120
  }

  // Kicker
  ctx.fillStyle = theme.accent
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.font = `600 28px ${theme.bodyFamily}`
  ctx.fillText(kicker, CONTENT_X, cursorY)
  cursorY += 60

  // Date (1ʳᵉ lettre en capitale)
  const dateText = concert.dateLabel.charAt(0).toUpperCase() + concert.dateLabel.slice(1)
  ctx.fillStyle = theme.text
  if (poster) {
    ctx.font = `700 54px ${theme.displayFamily}`
    for (const line of wrapText(ctx, dateText, CONTENT_W, 2)) {
      ctx.fillText(line, CONTENT_X, cursorY)
      cursorY += 64
    }
  } else {
    ctx.font = `700 84px ${theme.displayFamily}`
    for (const line of wrapText(ctx, dateText, CONTENT_W, 3)) {
      ctx.fillText(line, CONTENT_X, cursorY)
      cursorY += 96
    }
  }

  // Venue
  cursorY += 56
  ctx.fillStyle = theme.textMuted
  ctx.font = `400 30px ${theme.bodyFamily}`
  ctx.fillText(wrapText(ctx, concert.venueLabel, CONTENT_W, 1)[0] ?? '', CONTENT_X, cursorY)

  // Line-up (omis si absent)
  if (concert.lineupNames.length > 0) {
    cursorY += 44
    const lineupText = `${labels.lineupPrefix} ${concert.lineupNames.join(', ')}`
    ctx.fillText(wrapText(ctx, lineupText, CONTENT_W, 1)[0] ?? '', CONTENT_X, cursorY)
  }

  // Motif décoratif — hauteur max dépend de la présence d'une affiche
  const waveTop = cursorY + 24
  const maxWaveH = poster ? 60 : 180
  const actualWaveHeight = Math.max(0, Math.min(maxWaveH, CARD_HEIGHT - PAD - 28 - waveTop))
  drawPattern(ctx, theme, concert.slug, waveTop, actualWaveHeight)

  drawFooter(ctx, theme, identity)

  return canvasToPng(canvas)
}

// ── Target factory ────────────────────────────────────────────────────────────

export function concertShareTarget(
  concert: ShareableConcert,
  identity: ShareIdentity,
  labels: ConcertShareLabels,
  deepLink: ShareDeepLinkConfig,
): ShareTarget {
  const url = buildConcertDeepLink(concert, deepLink)
  const values = { name: identity.name, date: concert.dateLabel, venue: concert.venueLabel }
  return {
    key: `concert:${concert.slug}`,
    url,
    shareTitle: fillTemplate(labels.shareTitleTemplate, values),
    shareText: fillTemplate(labels.shareTextTemplate, values),
    fileName: concert.slug,
    render: (scope) => renderConcertCard({ concert, identity, labels, themeScope: scope }),
  }
}
