import 'dotenv/config'
import { helper } from '@qubiform/utils'
import { resolve } from 'path'

// environment
export const NODE_ENV: string = process.env.NODE_ENV || 'development'
export const ROOT_PATH = process.cwd()

// App serve
export const APP_LISTEN_PORT: number = +process.env.APP_LISTEN_PORT || 9157
export const APP_LISTEN_HOSTNAME: string = process.env.APP_LISTEN_HOSTNAME || '0.0.0.0'
export const APP_HOMEPAGE_URL: string =
  process.env.APP_HOMEPAGE_URL || `http://${APP_LISTEN_HOSTNAME}:${APP_LISTEN_PORT}`
export const REDIS_URL: string = process.env.REDIS_URL || 'redis://127.0.0.1:6379'
export const TRUST_PROXY: boolean | number | string = parseTrustProxy(process.env.TRUST_PROXY)
// Global requests per minute per IP
export const APP_RATE_LIMIT: number = +process.env.APP_RATE_LIMIT || 1000
export const CORS_ALLOWED_ORIGINS: string[] = (process.env.CORS_ALLOWED_ORIGINS || APP_HOMEPAGE_URL)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

// Cookie
export const COOKIE_MAX_AGE: string = process.env.COOKIE_MAX_AGE || '1y'
export const COOKIE_DOMAIN: string = process.env.COOKIE_DOMAIN || new URL(APP_HOMEPAGE_URL).hostname
export const SESSION_KEY: string = process.env.SESSION_KEY
export const SESSION_MAX_AGE: string = process.env.SESSION_MAX_AGE || '15d'

// Static

export const STATIC_DIR: string = resolve(ROOT_PATH, 'static')
export const VIEW_DIR: string = resolve(ROOT_PATH, 'view')

// Stripe
export const STRIPE_VERSION: string = process.env.STRIPE_VERSION
export const STRIPE_PUBLISHABLE_KEY: string = process.env.STRIPE_PUBLISHABLE_KEY
export const STRIPE_SECRET_KEY: string = process.env.STRIPE_SECRET_KEY
export const STRIPE_CONNECT_CLIENT_ID: string = process.env.STRIPE_CONNECT_CLIENT_ID
export const STRIPE_WEBHOOK_SECRET_KEY: string = process.env.STRIPE_WEBHOOK_SECRET_KEY
// Signing secret of the webhook endpoint that listens to connected accounts. Payments are
// created on the form owner's account, so their events only reach that endpoint.
export const STRIPE_CONNECT_SECRET_KEY: string =
  process.env.STRIPE_CONNECT_SECRET_KEY || STRIPE_WEBHOOK_SECRET_KEY

export function parseTrustProxy(value?: string): boolean | number | string {
  const normalized = value?.trim()

  if (!normalized || normalized.toLowerCase() === 'false') {
    return false
  }

  if (normalized.toLowerCase() === 'true') {
    return true
  }

  if (/^\d+$/.test(normalized)) {
    return Number(normalized)
  }

  return normalized
}

export const GOOGLE_LOGIN_CLIENT_ID: string = process.env.GOOGLE_LOGIN_CLIENT_ID
export const GOOGLE_LOGIN_CLIENT_SECRET: string = process.env.GOOGLE_LOGIN_CLIENT_SECRET
export const DISABLE_LOGIN_WITH_GOOGLE =
  helper.isEmpty(GOOGLE_LOGIN_CLIENT_ID) || helper.isEmpty(GOOGLE_LOGIN_CLIENT_SECRET)
