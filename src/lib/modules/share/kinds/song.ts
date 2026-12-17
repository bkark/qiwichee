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

export interface ShareableSong {
  /** Slug de la chanson — ancre, deep link, graine du motif décoratif.
   *  Le slug est l'identifiant unique du catalogue ; aucun UUID n'est émis. */
  slug: string
  title: string
  /** Null si la chanson est orpheline — la ligne de contexte affiche identity.name seul. */
  releaseTitle: string | null
  /** Null si orpheline — buildSongDeepLink omet le paramètre release. */
  releaseSlug: string | null
  /** URL de la pochette. Présence garantie : ce type n'est créé que quand artwork != null. */
  artworkUrl: string
  artworkAlt: string | null
}

export interface SongShareLabels {
  /** aria-label, gabarit {title}. Seul texte lu en variante 'icon'. */
  actionAriaTemplate: string
  /** Titre passé à l'OS. Gabarit {title} / {name}. */
  shareTitleTemplate: string
  shareTextTemplate: string
  /** Mot imprimé sur la carte, au-dessus du titre de release. */
  cardReleaseKicker: string
}

// ── Deep link ─────────────────────────────────────────────────────────────────

export const SHARE_PARAM_RELEASE = 'release'
export const SHARE_PARAM_SONG = 'song'

/**
 * DÉCISION 2 : le lien émis porte TOUJOURS le slug.
 * Un UUID dans une URL partagée n'est lisible ni par un humain ni par un
 * crawler, et le slug sert déjà d'ancre. Le slug est l'identifiant unique
 * du catalogue — aucun UUID n'est ni stocké ni émis dans ShareableSong.
 * Si releaseSlug est null (chanson orpheline), le paramètre release est omis.
 */
const SONG_HASH = 'music'

export function buildSongDeepLink(
  song: ShareableSong,
  config: ShareDeepLinkConfig,
): string {
  const params: Record<string, string> = {}
  if (song.releaseSlug) params[SHARE_PARAM_RELEASE] = song.releaseSlug
  params[SHARE_PARAM_SONG] = song.slug
  return buildDeepLink(config, params, SONG_HASH)
}

export interface IncomingSongLink {
  release: string | null
  /** Le slug est l'identifiant unique du catalogue. */
  song: string
}

export function readSongDeepLink(
  search: URLSearchParams,
): IncomingSongLink | null {
  const song = search.get(SHARE_PARAM_SONG)
  if (!song) return null
  return { release: search.get(SHARE_PARAM_RELEASE), song }
}

// ── Render ────────────────────────────────────────────────────────────────────

const ART_RADIUS = 28
const WAVE_HEIGHT = 60

export interface RenderSongCardInput {
  song: ShareableSong
  identity: ShareIdentity
  labels: Pick<SongShareLabels, 'cardReleaseKicker'>
  /** Diapo d'origine → hérite d'une palette [data-release] le jour venu. */
  themeScope?: Element | null
}

export async function renderSongCard(input: RenderSongCardInput): Promise<Blob> {
  const { song, identity, labels, themeScope } = input

  // Les fontes next/font se chargent en async : sans cette attente, la carte
  // se dessine dans la fonte de repli. Bug silencieux, image déjà partagée.
  if (document.fonts?.ready) await document.fonts.ready

  const theme = readShareCardTheme(themeScope)
  const artwork = await loadImage(song.artworkUrl)

  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('share: contexte 2d indisponible')

  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Pochette, recadrée en carré depuis le centre.
  const side = Math.min(artwork.naturalWidth, artwork.naturalHeight)
  ctx.save()
  roundedRectPath(ctx, CONTENT_X, PAD, CONTENT_W, CONTENT_W, ART_RADIUS)
  ctx.clip()
  ctx.drawImage(
    artwork,
    (artwork.naturalWidth - side) / 2,
    (artwork.naturalHeight - side) / 2,
    side,
    side,
    CONTENT_X,
    PAD,
    CONTENT_W,
    CONTENT_W,
  )
  ctx.restore()

  let cursorY = PAD + CONTENT_W + 76

  ctx.fillStyle = theme.text
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.font = `700 62px ${theme.displayFamily}`
  for (const line of wrapText(ctx, song.title, CONTENT_W, 2)) {
    ctx.fillText(line, CONTENT_X, cursorY)
    cursorY += 74
  }

  cursorY += 6
  ctx.fillStyle = theme.textMuted
  ctx.font = `400 30px ${theme.bodyFamily}`
  // RÈGLE RELEASE : si releaseTitle est null, la ligne de contexte affiche
  // uniquement identity.name.
  const context = song.releaseTitle
    ? `${labels.cardReleaseKicker} ${song.releaseTitle} · ${identity.name}`
    : identity.name
  ctx.fillText(wrapText(ctx, context, CONTENT_W, 1)[0] ?? '', CONTENT_X, cursorY)

  // Motif décoratif — ancré sous cursorY, pas sous CARD_HEIGHT.
  // Texte et motif partagent le même système de coordonnées ; le
  // chevauchement est structurellement impossible quelle que soit la
  // longueur du titre.
  // 24 = descente typique du corps 30 px (~8 px) + marge visuelle (16 px).
  // 28 = espace minimum entre le bas du motif et le baseline du pied.
  const waveTop = cursorY + 24
  const actualWaveHeight = Math.max(0, Math.min(WAVE_HEIGHT, CARD_HEIGHT - PAD - 28 - waveTop))
  drawPattern(ctx, theme, song.slug, waveTop, actualWaveHeight)

  drawFooter(ctx, theme, identity)

  return canvasToPng(canvas)
}

// ── Target factory ────────────────────────────────────────────────────────────

export function songShareTarget(
  song: ShareableSong,
  identity: ShareIdentity,
  labels: SongShareLabels,
  deepLink: ShareDeepLinkConfig,
): ShareTarget {
  const url = buildSongDeepLink(song, deepLink)
  const values = { title: song.title, name: identity.name }
  return {
    key: `song:${song.slug}`,
    url,
    shareTitle: fillTemplate(labels.shareTitleTemplate, values),
    shareText: fillTemplate(labels.shareTextTemplate, values),
    fileName: song.slug,
    render: (scope) => renderSongCard({ song, identity, labels, themeScope: scope }),
  }
}
