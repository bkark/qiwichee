export interface LineupEntry { name: string; url: string | null }

export interface ConcertPlace {
  venueName: string
  streetAddress: string | null
  postalCode: string | null
  city: string
}

export interface Concert {
  slug: string
  type: 'stream' | 'cocreate' | 'physical'
  status: 'announced' | 'live' | 'ended'
  title: string
  description: string | null
  lineup: LineupEntry[]
  startsAt: string
  endsAt: string | null
  timezone: string
  place: ConcertPlace | null
  priceLabel: string | null
  ticketUrl: string | null
  isPast: boolean
  cover: { src: string; credit: { role: string; name: string; url: string | null } | null } | null
}

export interface ConcertList { upcoming: Concert[]; past: Concert[] }
