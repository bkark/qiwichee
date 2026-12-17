'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ShareStatus, ShareTarget } from './types'

export interface UseShareResult {
  /** Clé de la target en cours de partage, ou null. */
  activeKey: string | null
  status: ShareStatus
  /** Pré-génère hors du chemin critique du clic. Idempotent. */
  prepare: (target: ShareTarget, scope?: Element | null) => void
  share: (target: ShareTarget, scope?: Element | null) => Promise<void>
}

const STATUS_RESET_MS = 2400

/**
 * ⚠️ CACHE BORNÉ. Un bouton par diapo × 200 chansons, sans plafond, ce sont
 * 200 PNG de 1080×1350 en mémoire. Quatre suffisent : la diapo centrée et
 * ses voisines immédiates.
 */
const CACHE_LIMIT = 4

function canShareFiles(files: File[]): boolean {
  if (typeof navigator === 'undefined' || !navigator.canShare) return false
  try {
    return navigator.canShare({ files })
  } catch {
    return false
  }
}

export function useShare(): UseShareResult {
  const [status, setStatus] = useState<ShareStatus>('idle')
  const [activeKey, setActiveKey] = useState<string | null>(null)

  const cache = useRef(new Map<string, Promise<Blob>>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const flash = useCallback((next: ShareStatus) => {
    if (!alive.current) return
    setStatus(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (!alive.current) return
      setStatus('idle')
      setActiveKey(null)
    }, STATUS_RESET_MS)
  }, [])

  const blobFor = useCallback(
    (target: ShareTarget, scope?: Element | null): Promise<Blob> => {
      const hit = cache.current.get(target.key)
      if (hit) {
        // Remise en tête : Map conserve l'ordre d'insertion.
        cache.current.delete(target.key)
        cache.current.set(target.key, hit)
        return hit
      }

      const pending = target.render(scope ?? null).catch((error: unknown) => {
        // Un échec ne reste pas en cache : le prochain clic réessaie.
        cache.current.delete(target.key)
        throw error
      })

      cache.current.set(target.key, pending)
      while (cache.current.size > CACHE_LIMIT) {
        const oldest = cache.current.keys().next().value
        if (oldest === undefined) break
        cache.current.delete(oldest)
      }
      return pending
    },
    [],
  )

  const prepare = useCallback<UseShareResult['prepare']>(
    (target, scope) => {
      if (typeof window === 'undefined') return
      if (cache.current.has(target.key)) return
      const run = () => {
        void blobFor(target, scope).catch(() => {
          /* silencieux : la pré-génération n'a pas le droit d'alerter */
        })
      }
      const idle = (window as Window & {
        requestIdleCallback?: (cb: () => void) => number
      }).requestIdleCallback
      if (idle) idle(run)
      else setTimeout(run, 200)
    },
    [blobFor],
  )

  const share = useCallback<UseShareResult['share']>(
    async (target, scope) => {
      setActiveKey(target.key)
      setStatus('pending')

      let file: File | null = null
      try {
        const blob = await blobFor(target, scope)
        file = new File([blob], `${target.fileName}.png`, { type: 'image/png' })
      } catch {
        file = null // On partagera le lien seul plutôt que rien.
      }

      // 1. Partage natif AVEC image.
      if (file && canShareFiles([file])) {
        try {
          await navigator.share({ files: [file], title: target.shareTitle, text: target.shareText, url: target.url })
          flash('shared')
          return
        } catch (error) {
          if ((error as Error)?.name === 'AbortError') {
            setStatus('idle')
            setActiveKey(null)
            return
          }
          // NotAllowedError = geste expiré pendant la génération. On descend.
        }
      }

      // 2. Partage natif SANS image (desktop Chrome, Android partiel).
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title: target.shareTitle, text: target.shareText, url: target.url })
          flash('shared')
          return
        } catch (error) {
          if ((error as Error)?.name === 'AbortError') {
            setStatus('idle')
            setActiveKey(null)
            return
          }
        }
      }

      // 3. Repli : lien au presse-papier, image téléchargée si elle existe.
      try {
        await navigator.clipboard.writeText(target.url)
        if (file) {
          const href = URL.createObjectURL(file)
          const a = document.createElement('a')
          a.href = href
          a.download = file.name
          a.click()
          URL.revokeObjectURL(href)
        }
        flash('copied')
      } catch {
        flash('failed')
      }
    },
    [blobFor, flash],
  )

  return { activeKey, status, prepare, share }
}
