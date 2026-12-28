// Partagé par AtelierGate (navigateur) et onFanLogin (serveur) : aucun import serveur ici.

/** Accord transmis par Supabase, à la CRÉATION du compte seulement. */
export const NEWS_OPT_IN_KEY = 'news_opt_in'

/** Accord transmis par le navigateur : couvre les comptes EXISTANTS, dont Supabase
 *  ignore `options.data`. Lu puis effacé par onFanLogin. */
export const NEWS_OPT_IN_COOKIE = 'atelier_news_opt_in'

/** Même durée de vie que le lien de connexion (1 h par défaut chez Supabase). */
export const NEWS_OPT_IN_MAX_AGE_S = 3600
