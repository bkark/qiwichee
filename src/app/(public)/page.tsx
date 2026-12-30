import { Suspense } from "react";
import AtelierGate from "@/components/AtelierGate";
import MusicSection from "@/app/components/MusicSection";
import BioSection from "@/app/components/BioSection";
import ConcertsSection from "@/app/components/ConcertsSection";
const LULLABIES_YOUTUBE_ID = 'L0mHWXa2UyQ'

// ─────────────────────────────────────────────────────────────
// ARTIST DATA — the ONLY block that changes per artist in the
// Résonance template. Everything below is reusable structure.
// ─────────────────────────────────────────────────────────────
const artist = {
  name: "Qiwi Chee",
  url: "https://qiwichee.com",
  genre: "Pop alternative",
  description:
    "Auteure-compositeure-interprète indépendante, basée à Paris. Pop alternative franco-algérienne-américaine, en français et en anglais.",
  // sameAs = verified official profiles. Identity-linking for search + AI.
  sameAs: [
    "https://open.spotify.com/artist/4Bu89sfVzy14qW0dK8Ugbs",
    "https://www.instagram.com/qiwichee/",
    "https://qiwichee.bandcamp.com/",
    "https://www.youtube.com/@qiwichee",
    "https://msha.ke/qiwichee/",
  ],
  // Streaming/social links rendered in the Music section.
   links: [
    { name: "Spotify",     icon: "spotify" as const,     href: "https://open.spotify.com/artist/4Bu89sfVzy14qW0dK8Ugbs" },
    { name: "Apple Music", icon: "applemusic" as const,  href: "https://music.apple.com/fr/artist/qiwi-chee/1676154343" },
    { name: "Deezer",      icon: "deezer" as const,      href: "https://www.deezer.com/fr/artist/204585817" },
    { name: "YouTube",     icon: "youtube" as const,     href: "https://www.youtube.com/@qiwichee" },
    { name: "Bandcamp",    icon: "bandcamp" as const,    href: "https://qiwichee.bandcamp.com/" },
    { name: "Instagram",   icon: "instagram" as const,   href: "https://www.instagram.com/qiwichee/" },
  ],
};

// Ancien nom de scène. « LEILANI » reste : c'est l'orthographe affichée sur Bandcamp,
// les moteurs de recherche doivent pouvoir relier les deux.
const ALTERNATE_NAMES = ["Leï Lani", "LEILANI"]

// schema.org MusicGroup — alternateName links the Leï Lani back catalogue to this identity.
const musicGroupSchema = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: artist.name,
  alternateName: ALTERNATE_NAMES,
  url: artist.url,
  genre: artist.genre,
  description: artist.description,
  sameAs: artist.sameAs,
};

// ⚠️ DETTE : cet ID existe AUSSI dans la table `songs`. Deux exemplaires du même
//    fait, libres de diverger. À réconcilier quand le JSON-LD lira le catalogue.
const lullabiesEmbed = { assetId: LULLABIES_YOUTUBE_ID, title: 'Qiwi Chee — Lullabies (clip officiel)' }
const videoObjectSchema = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: lullabiesEmbed.title,
  description: "Le clip officiel de Lullabies par Qiwi Chee.",
  embedUrl: `https://www.youtube-nocookie.com/embed/${lullabiesEmbed.assetId}`,
  contentUrl: `https://youtu.be/${lullabiesEmbed.assetId}`,
};

// MusicAlbum / MusicRecording per release — byArtist always the same MusicGroup.
// Dilemma: byArtist carries alternateName so search/AI can merge Leï Lani → Qiwi Chee.
const byArtist = { "@type": "MusicGroup", name: artist.name, alternateName: ALTERNATE_NAMES, url: artist.url }
const DILEMMA_URL = "https://leilanigroove.bandcamp.com/album/dilemma"
const musicReleasesSchema = [
  {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: "Lullabies",
    byArtist,
    inAlbum: { "@type": "MusicAlbum", name: "Dilemma", url: DILEMMA_URL },
    url: `https://youtu.be/${lullabiesEmbed.assetId}`,
  },
  {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: "Hybrid Fruit",
    albumReleaseType: "https://schema.org/EPRelease",
    numTracks: 6,
    datePublished: "2024-10-27",
    byArtist,
    url: "https://qiwichee.bandcamp.com/album/hybrid-fruit",
  },
  {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: "Une dernière chose",
    datePublished: "2023-03-31",
    byArtist,
    url: "https://qiwichee.bandcamp.com/track/une-derni-re-chose",
  },
  {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: "Dilemma",
    albumReleaseType: "https://schema.org/EPRelease",
    numTracks: 5,
    datePublished: "2019",
    byArtist,
    url: DILEMMA_URL,
  },
]

// searchParams carries error codes forwarded from the auth callback
type SearchParams = Promise<{ error?: string }>

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  return (
    <div className="min-h-screen text-text">
      {/* Structured data — invisible to humans, read by crawlers/AI */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(musicGroupSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoObjectSchema) }}
      />
      {musicReleasesSchema.map((schema) => (
        <script
          key={schema.name}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

                  <main className="mx-auto md:bg-bg max-w-3xl px-6">
        <section className="py-10" aria-labelledby="hero-heading">
          <h1
            id="hero-heading"
            className="font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            Qiwi Chee
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Auteure-compositeure-interprète indépendante. Pop alternative, en français et en anglais.
          </p>
        </section>

        <ConcertsSection
          artistSlug="qiwichee"
          artistName={artist.name}
          artistUrl={artist.url}
          shareDomain="qiwichee.com"
        />

        <AtelierGate artistName={artist.name} initialError={error} />

        <section
          id="about"
          className="scroll-mt-14 border-t border-border py-8"
          aria-labelledby="about-heading"
        >
          <h2 id="about-heading" className="font-display text-2xl font-semibold tracking-tight">
            À propos
          </h2>
          <BioSection />
        </section>

        <section
          id="music"
          className="scroll-mt-14 border-t border-border py-8"
          aria-labelledby="music-heading"
        >
          <h2 id="music-heading" className="font-display text-2xl font-semibold tracking-tight">
            Musique
          </h2>
          {/* Suspense requis : SongSwitcher utilise useSearchParams (deep link). */}
          <Suspense fallback={null}>
            <MusicSection artistSlug="qiwichee" locale="fr" artistLinks={artist.links} />
          </Suspense>
        </section>
      </main>

    </div>
  );
}
