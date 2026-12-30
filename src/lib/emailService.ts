import 'server-only'
import crypto from 'crypto'
import { z } from 'zod'

// Audience ID from CLAUDE.md — per-artist constant, not sensitive
const AUDIENCE_ID = 'c5532d5f66'

const TIMEOUT_MS = 4000

function datacenter(): string {
  const key = process.env.MAILCHIMP_API_KEY
  if (!key) throw new Error('MAILCHIMP_API_KEY is not set')
  const dc = key.split('-').at(-1)
  if (!dc) throw new Error('MAILCHIMP_API_KEY format invalid — expected <key>-<dc>')
  return dc
}

function md5(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex')
}

const memberSchema = z.object({ status: z.string() })
const problemSchema = z.object({ title: z.string().optional(), detail: z.string().optional() })

class MailchimpError extends Error {
  constructor(
    readonly status: number,
    readonly title: string | undefined,
    detail: string,
  ) {
    super(`Mailchimp ${status}: ${detail}`)
  }
}

/** Appelle la fiche d'un contact et retourne son statut Mailchimp. */
async function memberRequest(
  method: 'GET' | 'PUT' | 'PATCH',
  email: string,
  body?: Record<string, string>,
): Promise<string> {
  const normalised = email.toLowerCase().trim()
  const url = `https://${datacenter()}.api.mailchimp.com/3.0/lists/${AUDIENCE_ID}/members/${md5(normalised)}`
  const auth = Buffer.from(`anystring:${process.env.MAILCHIMP_API_KEY}`).toString('base64')

  const res = await fetch(url, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

  const json: unknown = await res.json().catch(() => ({}))
  if (!res.ok) {
    const problem = problemSchema.safeParse(json)
    const { title, detail } = problem.success ? problem.data : {}
    throw new MailchimpError(res.status, title, detail ?? res.statusText)
  }
  return memberSchema.parse(json).status
}

// Called after magic-link verification — email ownership is already proven by Supabase,
// so we use status_if_new:"subscribed" (not "pending") to skip the Mailchimp confirmation mail.
// Ne change JAMAIS le statut d'un contact existant : un désinscrit reste désinscrit.
export async function subscribeFan(email: string): Promise<string> {
  return memberRequest('PUT', email, {
    email_address: email.toLowerCase().trim(),
    status_if_new: 'subscribed',
  })
}

/** Le fan vient de dire oui : on le (ré)inscrit, même s'il s'était désinscrit. */
export async function optInFan(email: string): Promise<string> {
  const email_address = email.toLowerCase().trim()
  try {
    return await memberRequest('PUT', email, {
      email_address,
      status_if_new: 'subscribed',
      status: 'subscribed',
    })
  } catch (err) {
    // ★ Mailchimp refuse de réinscrire directement quelqu'un qui s'est désinscrit par le
    //   lien d'un e-mail. Seule voie : « pending », il lui envoie un e-mail à confirmer.
    if (err instanceof MailchimpError && err.title === 'Member In Compliance State') {
      return memberRequest('PUT', email, {
        email_address,
        status_if_new: 'pending',
        status: 'pending',
      })
    }
    throw err
  }
}

/** Le fan ne veut plus d'e-mails. Contact inconnu de Mailchimp : rien à faire. */
export async function optOutFan(email: string): Promise<void> {
  try {
    await memberRequest('PATCH', email, { status: 'unsubscribed' })
  } catch (err) {
    if (err instanceof MailchimpError && err.status === 404) return
    throw err
  }
}

/** Statut Mailchimp actuel, ou null si le contact n'existe pas. */
export async function getFanEmailStatus(email: string): Promise<string | null> {
  try {
    return await memberRequest('GET', email)
  } catch (err) {
    if (err instanceof MailchimpError && err.status === 404) return null
    throw err
  }
}
