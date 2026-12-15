import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { safeHttpsUrl } from '@/lib/url/safeHttpsUrl'
import type { Concert, ConcertList, LineupEntry } from './types'

// ── Forme brute du RPC ────────────────────────────────────────────────────────

const lineupEntryRawSchema = z.object({
  name: z.string(),
  url: z.string().nullable().optional(),
})

const rowSchema = z.object({
  slug: z.string(),
  type: z.enum(['stream', 'cocreate', 'physical']),
  status: z.enum(['announced', 'live', 'ended']),
  title: z.string(),
  description: z.string().nullable(),
  lineup: z.array(lineupEntryRawSchema).nullable(),
  starts_at: z.string(),
  ends_at: z.string().nullable(),
  timezone: z.string(),
  venue_name: z.string().nullable(),
  street_address: z.string().nullable(),
  postal_code: z.string().nullable(),
  city: z.string().nullable(),
  price_label: z.string().nullable(),
  ticket_url: z.string().nullable().transform(safeHttpsUrl),
  cover_image_url: z.string().nullable(),
  cover_credit: z
    .object({ role: z.string(), name: z.string(), url: z.string().nullable().optional() })
    .nullable()
    .catch(null),
  is_past: z.boolean(),
})

const rowsSchema = z.array(rowSchema)

type Row = z.infer<typeof rowSchema>

// ── Helpers de mapping ────────────────────────────────────────────────────────

function toCover(row: Row): Concert['cover'] {
  const src = row.cover_image_url
  if (!src) return null
  if (!src.startsWith('/') && !src.startsWith('https://')) return null
  const raw = row.cover_credit
  const credit = raw
    ? { role: raw.role, name: raw.name, url: safeHttpsUrl(raw.url) }
    : null
  return { src, credit }
}

function toLineup(raw: Array<{ name: string; url?: string | null }> | null): LineupEntry[] {
  if (!raw) return []
  return raw.map((entry) => ({ name: entry.name, url: safeHttpsUrl(entry.url) }))
}

function toConcert(row: Row): Concert {
  return {
    slug: row.slug,
    type: row.type,
    status: row.status,
    title: row.title,
    description: row.description,
    lineup: toLineup(row.lineup),
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    timezone: row.timezone,
    place:
      row.type === 'physical' && row.venue_name && row.city
        ? {
            venueName: row.venue_name,
            streetAddress: row.street_address,
            postalCode: row.postal_code,
            city: row.city,
          }
        : null,
    priceLabel: row.price_label,
    ticketUrl: row.ticket_url,
    isPast: row.is_past,
    cover: toCover(row),
  }
}

// ── API publique du module ────────────────────────────────────────────────────

/**
 * @throws si le RPC échoue ou si la forme du retour a changé.
 *         L'appelant (ConcertsSection) décide de l'affichage dégradé.
 */
export async function getConcerts(artistSlug: string): Promise<ConcertList> {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc('get_concerts', {
    p_artist_slug: artistSlug,
  })

  if (error) {
    throw new Error(
      `[concertsClient.getConcerts] RPC en échec pour « ${artistSlug} » : ${error.message}`,
    )
  }

  const parsed = rowsSchema.safeParse(data ?? [])
  if (!parsed.success) {
    throw new Error(
      `[concertsClient.getConcerts] forme inattendue du RPC : ${parsed.error.message}`,
    )
  }

  const upcoming: Concert[] = []
  const past: Concert[] = []

  // Le RPC retourne les lignes en order ASC starts_at.
  // upcoming → ordre chronologique (push).
  // past → ordre inverse, plus récent en tête (unshift).
  for (const row of parsed.data) {
    const concert = toConcert(row)
    if (concert.isPast) {
      past.unshift(concert)
    } else {
      upcoming.push(concert)
    }
  }

  return { upcoming, past }
}
