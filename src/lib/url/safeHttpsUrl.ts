/**
 * Retourne l'URL si elle est valide et commence par https://, null sinon.
 * Utilisé par BioSection et concerts/client pour rejeter silencieusement
 * les URLs invalides ou non-https (z.url() accepte javascript: etc.).
 */
export function safeHttpsUrl(val: string | null | undefined): string | null {
  if (!val) return null
  if (!val.startsWith('https://')) return null
  try {
    new URL(val)
    return val
  } catch {
    return null
  }
}
