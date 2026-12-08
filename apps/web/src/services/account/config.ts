/** Same-origin path served by the Vite dev proxy (see apps/web/vite.config.ts). */
const DEV_API_PROXY_PREFIX = `/md-api`

/** Configured md-api origin, without a trailing slash. */
export const MD_API_ORIGIN = (
  import.meta.env.VITE_MD_API_URL
    ?? import.meta.env.VITE_SYNC_API_URL
    ?? ``
).replace(/\/$/, ``)

const isExtensionPage
  = typeof window !== `undefined`
    && /^(?:chrome-extension|moz-extension|safari-web-extension):$/.test(window.location.protocol)

/**
 * md-api base URL for browser requests (cloud sync, account login, marketplace).
 *
 * In the web dev server requests go through the Vite proxy so local hosts do not
 * depend on md-api's CORS allowlist. Extension pages and production builds call
 * md-api directly.
 */
export const MD_API_URL = import.meta.env.DEV && MD_API_ORIGIN && !isExtensionPage
  ? DEV_API_PROXY_PREFIX
  : MD_API_ORIGIN

/** OAuth redirect fragment parameter name. */
export const OAUTH_TOKEN_HASH_KEY = `account_token`

export function isAccountConfigured(): boolean {
  return Boolean(MD_API_URL)
}

/** Whether to show account entry in UI (login / profile). */
export function isAccountUiEnabled(): boolean {
  const flag = import.meta.env.VITE_ACCOUNT_UI_ENABLED
  if (flag === `false` || flag === `0`)
    return false
  return isAccountConfigured()
}

/** Start GitHub OAuth login. */
export function gotoLogin(): void {
  const entry = `${window.location.origin}${window.location.pathname}`
  const redirect = encodeURIComponent(entry)
  window.location.href = `${MD_API_URL}/auth/github?redirect=${redirect}`
}
