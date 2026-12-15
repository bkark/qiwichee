import { Fragment } from 'react'
import Image from 'next/image'
import { getConcerts } from '@/lib/modules/concerts/client'
import type { Concert, ConcertPlace } from '@/lib/modules/concerts/types'
import ExternalLink from './ExternalLink'

interface ConcertsSectionProps {
  artistSlug: string
  artistName: string
  artistUrl: string
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(isoString: string, timezone: string, showTime: boolean): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    // ★ OBLIGATOIRE : Vercel tourne en UTC → sans timezone explicite,
    //   21:00 Europe/Paris deviendrait 20:00 en hiver.
    timeZone: timezone,
  }
  if (showTime) {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }
  return new Intl.DateTimeFormat('fr-FR', options).format(new Date(isoString))
}

function formatAddress(place: ConcertPlace): string {
  const parts: string[] = []
  if (place.streetAddress) parts.push(place.streetAddress)
  const cityLine = [place.postalCode, place.city].filter(Boolean).join(' ')
  if (cityLine) parts.push(cityLine)
  return parts.join(', ')
}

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

// ── Composant article ─────────────────────────────────────────────────────────

function ConcertArticle({
  concert,
  isPast,
  eagerLoad = false,
}: {
  concert: Concert
  isPast: boolean
  eagerLoad?: boolean
}) {
  const address = concert.place ? formatAddress(concert.place) : null

  return (
    <article
      className={[
        'py-4 border-b border-border last:border-b-0',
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
                alt={`Affiche du concert ${concert.title}, ${formatDate(concert.startsAt, concert.timezone, false)}`}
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
            {formatDate(concert.startsAt, concert.timezone, !isPast)}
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

          {!isPast && concert.ticketUrl && (
            <div className="mt-3">
              <ExternalLink
                href={concert.ticketUrl}
                showArrow={false}
                className="inline-flex min-h-[44px] items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-contrast transition-opacity duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                Billetterie
              </ExternalLink>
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
              <ConcertArticle key={concert.slug} concert={concert} isPast={false} eagerLoad={i === 0} />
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
              <ConcertArticle key={concert.slug} concert={concert} isPast={true} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
