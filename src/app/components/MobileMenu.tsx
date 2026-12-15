'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'

export interface NavLink {
  label: string
  href: string
  type: 'anchor' | 'route'
}

interface MobileMenuProps {
  links: NavLink[]
}

export default function MobileMenu({ links }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setIsOpen(false), [])

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }

    function handlePointerDown(e: PointerEvent) {
      const target = e.target as Node
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        close()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    // pointerdown couvre souris, doigt et stylet (menu mobile)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen, close])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-panel"
        aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-text hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          {isOpen ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id="mobile-nav-panel"
          className="absolute inset-x-0 top-full border-b border-border bg-bg sm:hidden"
        >
          <ul className="mx-auto flex max-w-3xl flex-col px-6 py-2">
            {links.map(({ label, href, type }) => (
              <li key={href}>
                {type === 'route' ? (
                  <Link
                    href={href}
                    onClick={close}
                    className="flex min-h-[44px] items-center text-sm hover:underline"
                  >
                    {label}
                  </Link>
                ) : (
                  <a
                    href={href}
                    onClick={close}
                    className="flex min-h-[44px] items-center text-sm hover:underline"
                  >
                    {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
