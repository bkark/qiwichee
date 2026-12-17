import type { ConcertPlace } from './types'

export function formatConcertDate(isoString: string, timezone: string, showTime: boolean): string {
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

export function formatAddress(place: ConcertPlace): string {
  const parts: string[] = []
  if (place.streetAddress) parts.push(place.streetAddress)
  const cityLine = [place.postalCode, place.city].filter(Boolean).join(' ')
  if (cityLine) parts.push(cityLine)
  return parts.join(', ')
}

/** UNE fonction pour l'émetteur (lien partagé) ET le récepteur (id de l'article). */
export function concertAnchorId(slug: string): string { return `concert-${slug}` }
