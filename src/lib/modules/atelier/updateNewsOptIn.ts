'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { optInFan, optOutFan } from '@/lib/emailService'
import { toNewsStatus, type NewsStatus } from './newsStatus'

type Result = { ok: true; status: NewsStatus } | { ok: false }

/** Active ou coupe les e-mails du fan connecté. L'adresse vient de la session, jamais du client. */
export async function updateNewsOptIn(input: boolean): Promise<Result> {
  const parsed = z.boolean().safeParse(input)
  if (!parsed.success) return { ok: false }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) return { ok: false }

  const saveDate = (date: string | null) =>
    supabase.from('fans').update({ news_opt_in_at: date }).eq('id', user.id)

  try {
    if (parsed.data) {
      // L'accord d'abord : jamais d'envoi sans accord enregistré.
      const { error } = await saveDate(new Date().toISOString())
      if (error) throw error
      try {
        return { ok: true, status: toNewsStatus(await optInFan(user.email), true) }
      } catch (err) {
        await saveDate(null)
        throw err
      }
    }

    // Mailchimp d'abord : c'est lui qui envoie, donc lui qu'il faut arrêter.
    await optOutFan(user.email)
    const { error } = await saveDate(null)
    if (error) throw error
    return { ok: true, status: 'off' }
  } catch (err) {
    console.error('[updateNewsOptIn] échec :', err)
    return { ok: false }
  }
}
