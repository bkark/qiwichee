import Link from 'next/link'
import MobileMenu, { type NavLink } from './MobileMenu'

// ★ Source de vérité unique pour la liste des liens — partagée entre le menu
//   desktop (rendu ici) et le menu mobile (MobileMenu.tsx).
//   Ordre = ordre d'apparition dans la page.
const NAV_LINKS: NavLink[] = [
  { label: 'Concerts', href: '/#concerts', type: 'anchor' },
  { label: 'Atelier',  href: '/#atelier',  type: 'anchor' },
  { label: 'À propos', href: '/#about',    type: 'anchor' },
  { label: 'Musique',  href: '/#music',    type: 'anchor' },
  { label: 'Contact',  href: '/contact',   type: 'route'  },
]

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      {/* ⚠️ py-2 ≈ 56 px de haut. Si cette valeur change, le scroll-mt-14 des
          sections ancrées dans (public)/page.tsx doit suivre — de même que
          HEADER_OFFSET = 56 dans SongSwitcher.tsx. Trois valeurs couplées,
          rien dans le code ne les relie. */}
      <nav
        aria-label="Navigation principale"
        className="mx-auto flex max-w-3xl items-center justify-between px-6 py-2"
      >
        <Link href="/" className="font-display text-lg font-semibold tracking-tight">
          Qiwi Chee
        </Link>

        {/* Desktop — masqué sur mobile */}
        {/* ★ <a> DÉLIBÉRÉ sur les ancres : <Link> ne garantit pas le défilement
            vers l'ancre lors d'un changement de route. Vérifié en local :
            /contact → section cible arrive bien visible sous le header. */}
        <ul className="hidden sm:flex gap-6 text-sm">
          {NAV_LINKS.map(({ label, href, type }) => (
            <li key={href}>
              {type === 'route' ? (
                <Link className="hover:underline" href={href}>
                  {label}
                </Link>
              ) : (
                <a className="hover:underline" href={href}>
                  {label}
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* Mobile — bouton + panneau, masqués en desktop par MobileMenu lui-même */}
        <MobileMenu links={NAV_LINKS} />
      </nav>
    </header>
  )
}
