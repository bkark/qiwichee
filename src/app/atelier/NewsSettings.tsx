'use client'

import { useState, useTransition } from 'react'
import { updateNewsOptIn } from '@/lib/modules/atelier/updateNewsOptIn'
import type { NewsStatus } from '@/lib/modules/atelier/newsStatus'

// TODO 3b — vers messages/fr.json, comme le reste du chrome.
const copy = {
  heading: 'Concerts et nouveautés par e-mail',
  on: 'Activé ✓ Tu reçois les dates de concert et les nouveautés.',
  pending: 'Presque ! Ouvre l’e-mail de confirmation que tu viens de recevoir et valide.',
  off: 'Désactivé. Tu ne reçois pas les dates de concert ni les nouveautés.',
  turnOn: 'Recevoir les e-mails',
  turnOff: 'Ne plus recevoir d’e-mails',
  saving: 'Un instant…',
  error: 'Ton choix n’a pas pu être enregistré. Réessaie dans un instant.',
}

export default function NewsSettings({ initialStatus }: { initialStatus: NewsStatus }) {
  const [status, setStatus] = useState(initialStatus)
  const [failed, setFailed] = useState(false)
  const [saving, startSaving] = useTransition()

  function toggle() {
    startSaving(async () => {
      setFailed(false)
      const result = await updateNewsOptIn(status === 'off').catch(() => ({ ok: false }) as const)
      if (result.ok) setStatus(result.status)
      else setFailed(true)
    })
  }

  return (
    <section aria-labelledby="news-heading" className="border-t border-border pt-8">
      <h2 id="news-heading" className="font-display text-lg font-semibold tracking-tight text-text">
        {copy.heading}
      </h2>
      <div aria-live="polite" aria-atomic="true" className="mt-3 text-sm">
        <p className={status === 'on' ? 'text-accent' : 'text-text'}>{copy[status]}</p>
        {failed && <p className="mt-2 text-text">{copy.error}</p>}
      </div>
      <button
        type="button"
        disabled={saving}
        onClick={toggle}
        className={`mt-4 rounded-md px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg disabled:opacity-50 ${
          status === 'off'
            ? 'bg-accent text-accent-contrast hover:opacity-90'
            : 'border border-border-strong bg-surface text-text hover:border-accent'
        }`}
      >
        {saving ? copy.saving : status === 'off' ? copy.turnOn : copy.turnOff}
      </button>
    </section>
  )
}
