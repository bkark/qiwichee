import { Fragment } from 'react'
import Image from 'next/image'
import { getConcerts } from '@/lib/modules/concerts/client'
import type { Concert, ConcertPlace } from '@/lib/modules/concerts/types'
import type { ShareIdentity, ShareDeepLinkConfig } from '@/lib/modules/share/types'
import { concertAnchorId, formatConcertDate, formatAddress } from '@/lib/modules/concerts/format'
import type { ShareableConcert } from '@/lib/modules/share/kinds/concert'
import { PLATFORM_WORDMARK } from '@/lib/modules/share/platform'
import ExternalLink from './ExternalLink'
import ConcertShareButton from './ConcertShareButton'

interface ConcertsSectionProps {
  artistSlug: string
  artistName: string
  artistUrl: string
  shareDomain: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function mapsUrl(place: ConcertPlace): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formatAddress(place))}`
}

function buildMusicEventSchema(
  concert: Concert,
  artistName: string,
  artistUrl: string,
): Record<string, unknown> | null {
  if (concert.type !== 'physical' || !concert.place) return null

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'MusicEvent',
    name: concert.title,
    startDate: concert.startsAt,
    ...(concert.endsAt ? { endDate: concert.endsAt } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: concert.place.venueName,
      address: {
        '@type': 'PostalAddress',
        ...(concert.place.streetAddress ? { streetAddress: concert.place.streetAddress } : {}),
        ...(concert.place.postalCode ? { postalCode: concert.place.postalCode } : {}),
        addressLocality: concert.place.city,
        addressCountry: 'FR',
      },
    },
    performer: [
      { '@type': 'MusicGroup', name: artistName, url: artistUrl },
      ...concert.lineup.map((entry) => ({
        '@type': 'MusicGroup',
        name: entry.name,
        ...(entry.url ? { url: entry.url } : {}),
      })),
    ],
    url: artistUrl,
    ...(concert.cover ? { image: new URL(concert.cover.src, artistUrl).href } : {}),
  }

  if (concert.ticketUrl) {
    schema.offers = { '@type': 'Offer', url: concert.ticketUrl }
  }

  return schema
}

// ⚠️ SEUL POINT DE COUPLAGE entre concerts/types.ts et share/kinds/concert.ts.
// Retourne null si : concert passé, non-physique, ou sans lieu.
function toShareableConcert(concert: Concert): ShareableConcert | null {
  if (concert.isPast || concert.type !== 'physical' || !concert.place) return null
  return {
    slug: concert.slug,
    anchorId: concertAnchorId(concert.slug),
    title: concert.title,
    dateLabel: formatConcertDate(concert.startsAt, concert.timezone, true),
    venueLabel: [concert.place.venueName, concert.place.city].join(', '),
    lineupNames: concert.lineup.map((e) => e.name),
    posterUrl: concert.cover?.src ?? null,
  }
}

// ── Composant article ─────────────────────────────────────────────────────────

function ConcertArticle({
  concert,
  isPast,
  eagerLoad = false,
  shareableConcert,
  shareIdentity,
  shareDeepLink,
}: {
  concert: Concert
  isPast: boolean
  eagerLoad?: boolean
  shareableConcert: ShareableConcert | null
  shareIdentity: ShareIdentity
  shareDeepLink: ShareDeepLinkConfig
}) {
  const address = concert.place ? formatAddress(concert.place) : null

  return (
    <article
      id={concertAnchorId(concert.slug)}
      data-share-scope
      className={[
        'scroll-mt-14 rounded-md py-4 border-b border-border last:border-b-0',
        'target:ring-2 target:ring-accent target:ring-offset-4 target:ring-offset-bg',
        isPast ? 'text-muted' : '',
      ]
        .join(' ')
        .trim()}
    >
      <div
        className={
          isPast
            ? 'flex gap-3 items-start'
            : 'flex flex-col gap-3 sm:flex-row sm:gap-4 items-start'
        }
      >
        {/* Affiche — À venir : pleine largeur mobile, ~160 px desktop */}
        {!isPast && concert.cover && (
          <div className="w-full max-w-[280px] sm:w-40 flex-shrink-0">
            {/* aspect-[1/1.414] = format A des affiches (1414×2000).
                Un futur artiste avec un autre ratio verra de petites marges
                (object-contain), pas une image déformée. */}
            <div className="relative aspect-[1/1.414] overflow-hidden rounded-md border border-border">
              <Image
                fill
                src={concert.cover.src}
                alt={`Affiche du concert ${concert.title}, ${formatConcertDate(concert.startsAt, concert.timezone, false)}`}
                className="object-contain"
                sizes="(min-width: 640px) 160px, 280px"
                loading={eagerLoad ? 'eager' : undefined}
              />
            </div>
            {concert.cover.credit && (
              <p className="mt-1 text-xs text-muted">
                {concert.cover.credit.role.charAt(0).toUpperCase() +
                  concert.cover.credit.role.slice(1)}{' '}
                :{' '}
                {concert.cover.credit.url ? (
                  <ExternalLink
                    href={concert.cover.credit.url}
                    showArrow={false}
                    className="underline decoration-1 underline-offset-2 hover:text-accent"
                  >
                    {concert.cover.credit.name}
                  </ExternalLink>
                ) : (
                  concert.cover.credit.name
                )}
              </p>
            )}
          </div>
        )}

        {/* Affiche — Passés : vignette format A, sans crédit */}
        {isPast && concert.cover && (
          <div className="relative w-12 aspect-[1/1.414] flex-shrink-0 overflow-hidden rounded-md border border-border">
            <Image
              fill
              src={concert.cover.src}
              alt={`Affiche ${concert.title}`}
              className="object-contain"
              sizes="48px"
            />
          </div>
        )}

        {/* Texte */}
        <div className="flex-1 min-w-0">
          <time dateTime={concert.startsAt} className="text-sm text-muted">
            {formatConcertDate(concert.startsAt, concert.timezone, !isPast)}
          </time>

          <p className="mt-1 font-medium">{concert.title}</p>

          {concert.lineup.length > 0 && (
            <p className="mt-0.5 text-sm text-muted">
              avec{' '}
              {concert.lineup.map((entry, i) => (
                <Fragment key={i}>
                  {i > 0 && ', '}
                  {entry.url ? (
                    <ExternalLink
                      href={entry.url}
                      showArrow={false}
                      className="underline decoration-1 underline-offset-2 hover:text-accent"
                    >
                      {entry.name}
                    </ExternalLink>
                  ) : (
                    entry.name
                  )}
                </Fragment>
              ))}
            </p>
          )}

          {concert.place && (
            <div className="mt-0.5 text-sm text-muted">
              <span>{concert.place.venueName}</span>
              {address && (
                <>
                  {' — '}
                  {!isPast ? (
                    <ExternalLink
                      href={mapsUrl(concert.place)}
                      aria-label={`${address} — voir sur une carte`}
                      showArrow={false}
                      className="underline decoration-1 underline-offset-2 hover:text-accent"
                    >
                      {address}
                    </ExternalLink>
                  ) : (
                    <span>{address}</span>
                  )}
                </>
              )}
            </div>
          )}

          {!isPast && concert.priceLabel && (
            <p className="mt-2 text-sm text-muted">{concert.priceLabel}</p>
          )}

          {!isPast && (concert.ticketUrl || shareableConcert) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {concert.ticketUrl && (
                <ExternalLink
                  href={concert.ticketUrl}
                  showArrow={false}
                  className="inline-flex min-h-[44px] items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-contrast transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  Billetterie
                </ExternalLink>
              )}
              {shareableConcert && (
                <ConcertShareButton
                  concert={shareableConcert}
                  identity={shareIdentity}
                  deepLink={shareDeepLink}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

// ── Composant principal (serveur) ─────────────────────────────────────────────

export default async function ConcertsSection({
  artistSlug,
  artistName,
  artistUrl,
  shareDomain,
}: ConcertsSectionProps) {
  let concertList
  try {
    concertList = await getConcerts(artistSlug)
  } catch (err) {
    console.error('[ConcertsSection]', err)
    return null
  }

  const { upcoming, past } = concertList
  if (upcoming.length === 0 && past.length === 0) return null

  const schemas = [...upcoming, ...past]
    .map((c) => buildMusicEventSchema(c, artistName, artistUrl))
    .filter(Boolean)

  const shareIdentity: ShareIdentity = {
    name: artistName,
    domain: shareDomain,
    platformWordmark: PLATFORM_WORDMARK,
  }

  // ⚠️ NEXT_PUBLIC_SITE_ORIGIN doit être défini sur Vercel (type Config, toutes branches).
  const shareDeepLink: ShareDeepLinkConfig = {
    origin: process.env.NEXT_PUBLIC_SITE_ORIGIN!,
    path: '/',
  }

  return (
    <section
      id="concerts"
      className="scroll-mt-14 border-t border-border py-8"
      aria-labelledby="concerts-heading"
    >
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      ))}

      <h2
        id="concerts-heading"
        className="font-display text-2xl font-semibold tracking-tight"
      >
        Concerts
      </h2>

      {upcoming.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">
            À venir
          </h3>
          <div>
            {upcoming.map((concert, i) => (
              <ConcertArticle
                key={concert.slug}
                concert={concert}
                isPast={false}
                eagerLoad={i === 0}
                shareableConcert={toShareableConcert(concert)}
                shareIdentity={shareIdentity}
                shareDeepLink={shareDeepLink}
              />
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted">
            Concerts passés
          </h3>
          <div>
            {past.map((concert) => (
              <ConcertArticle
                key={concert.slug}
                concert={concert}
                isPast={true}
                shareableConcert={toShareableConcert(concert)}
                shareIdentity={shareIdentity}
                shareDeepLink={shareDeepLink}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
