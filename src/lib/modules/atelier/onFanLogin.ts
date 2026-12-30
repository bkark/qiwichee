import 'server-only'
import { cookies } from 'next/headers'
import { after } from 'next/server'
import type { User } from '@supabase/supabase-js'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { optInFan, subscribeFan } from '@/lib/emailService'
import { sendMail } from '@/lib/mailService'
import { NEWS_OPT_IN_COOKIE, NEWS_OPT_IN_KEY } from './newsOptIn'

// Appelé par /auth/callback ET /auth/confirm, une fois la session ouverte.
// Un seul exemplaire : deux copies avaient déjà le même défaut chacune.

const touchFanSchema = z.object({ is_new: z.boolean(), visits: z.number() })

type ServerClient = Awaited<ReturnType<typeof createClient>>

/** Enregistre la visite et retourne la page d'arrivée. */
export async function onFanLogin(supabase: ServerClient, user: User): Promise<string> {
  const email = user.email!

  // ★ touch_fan est un `returns table` : sans .single(), `data` est un TABLEAU,
  //   is_new vaut undefined et personne n'arrive jamais sur /atelier/welcome.
  const { data, error } = await supabase.rpc('touch_fan', { p_email: email }).single()
  if (error) console.error('[onFanLogin] touch_fan a échoué :', error)

  const parsed = touchFanSchema.safeParse(data)
  const isNew = parsed.success && parsed.data.is_new

  // La base d'abord : l'accord est daté dans `fans`, Mailchimp n'en est que la copie.
  // Deux porteurs : les métadonnées (compte neuf) et le cookie (compte existant).
  // Le cookie est effacé dès qu'il est lu : un accord ne se rejoue pas.
  const cookieStore = await cookies()
  const optInFromCookie = cookieStore.get(NEWS_OPT_IN_COOKIE)?.value === '1'
  if (optInFromCookie) cookieStore.delete(NEWS_OPT_IN_COOKIE)

  const optInFromSignup = isNew && user.user_metadata?.[NEWS_OPT_IN_KEY] === true

  const justOptedIn = optInFromSignup || optInFromCookie

  if (justOptedIn) {
    const { error: optInError } = await supabase
      .from('fans')
      .update({ news_opt_in_at: new Date().toISOString() })
      .eq('id', user.id)
      .is('news_opt_in_at', null) // garde la date du PREMIER accord
    if (optInError) console.error('[onFanLogin] accord non enregistré :', optInError)
  }

  const { data: fan, error: fanError } = await supabase
    .from('fans')
    .select('news_opt_in_at')
    .eq('id', user.id)
    .single()
  if (fanError) console.error('[onFanLogin] lecture de l’accord impossible :', fanError)

  const hasOptedIn = Boolean(fan?.news_opt_in_at)

  // Attendu, lui : l'Atelier affiche le statut Mailchimp juste après la redirection.
  if (justOptedIn && hasOptedIn) {
    await optInFan(email).catch((err) => console.error('[onFanLogin] optInFan a échoué :', err))
  }

  // ★ after() garde la fonction en vie après la redirection. Un appel lancé sans
  //   être attendu peut être coupé par Vercel avant d'atteindre Mailchimp.
  after(async () => {
    // Relancé à chaque connexion : un échec se rattrape à la visite suivante.
    if (hasOptedIn && !justOptedIn) {
      try {
        const status = await subscribeFan(email)
        // Désinscrit par le lien d'un e-mail : la base suit.
        if (status === 'unsubscribed') {
          const { error: syncError } = await supabase
            .from('fans')
            .update({ news_opt_in_at: null })
            .eq('id', user.id)
          if (syncError) console.error('[onFanLogin] retrait non enregistré :', syncError)
        }
      } catch (err) {
        console.error('[onFanLogin] subscribeFan a échoué :', err)
      }
    }

    if (isNew) {
      const to = process.env.CONTACT_TO
      if (!to) {
        console.error('[onFanLogin] CONTACT_TO absent — notification non envoyée')
        return
      }
      const res = await sendMail({
        to,
        subject: '[Atelier] Nouvelle inscription',
        text: [
          `Email               : ${email}`,
          `E-mails d’annonce   : ${hasOptedIn ? 'oui' : 'non'}`,
          '',
          '---',
          'Origine : inscription à l’Atelier de qiwichee.com, adresse confirmée.',
        ].join('\n'),
      })
      if (!res.ok) console.error('[onFanLogin] notification non envoyée :', res.error)
    }
  })

  return isNew ? '/atelier/welcome' : '/atelier'
}
