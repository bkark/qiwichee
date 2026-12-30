// Partagé navigateur / serveur : aucun import serveur ici.

/** pending = Mailchimp attend que le fan confirme par e-mail. */
export type NewsStatus = 'on' | 'pending' | 'off'

/** Mailchimp décide, car c'est lui qui envoie. La base ne sert que s'il ne connaît pas
 *  le contact (null) ou ne répond pas (undefined). */
export function toNewsStatus(
  mailchimpStatus: string | null | undefined,
  hasOptedIn: boolean,
): NewsStatus {
  if (mailchimpStatus == null) return hasOptedIn ? 'on' : 'off'
  if (mailchimpStatus === 'subscribed') return 'on'
  if (mailchimpStatus === 'pending') return 'pending'
  return 'off'
}
