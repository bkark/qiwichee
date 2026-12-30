// http(s)://…, www.… ou un domaine suivi d'un chemin (exemple.com/page).
const LINK = /https?:\/\/|\bwww\.|\b[a-z0-9-]+\.[a-z]{2,}\/\S/i

/** Signale un lien, ne bloque rien : un programmateur peut légitimement en envoyer un. */
export function containsLink(...texts: string[]): boolean {
  return texts.some((text) => LINK.test(text))
}
