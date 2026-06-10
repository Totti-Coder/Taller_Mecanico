/**
 * In-memory sliding-window rate limiter.
 *
 * Production note: Replace with Redis-based implementation (e.g. Upstash)
 * when running multiple Node.js instances. This implementation is correct
 * for single-process deployments (Railway, single Vercel worker, etc.).
 *
 * ISO 27001 A.12.6.1 — Management of technical vulnerabilities
 */

type Window = { count: number; windowStart: number }

// Separate stores per limit profile to avoid key collisions
const store = new Map<string, Window>()

// Cleanup expired entries every 10 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now()
    for (const [key, w] of store) {
      if (now - w.windowStart > 30 * 60 * 1000) store.delete(key)
    }
  }, 10 * 60 * 1000)
}

// Development bypass — set DISABLE_RATE_LIMIT=true in .env to skip limits locally
const RATE_LIMIT_DISABLED = process.env.DISABLE_RATE_LIMIT === "true"

export interface RateLimitResult {
  allowed:    boolean
  remaining:  number
  retryAfterMs?: number
}

/**
 * Check and increment rate limit for a given key.
 *
 * @param key        Unique identifier (e.g. "login:192.168.1.1")
 * @param limit      Max allowed requests in the window
 * @param windowMs   Window duration in milliseconds
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  if (RATE_LIMIT_DISABLED) return { allowed: true, remaining: limit }

  const now     = Date.now()
  const current = store.get(key)

  // First request or window has expired -> start fresh
  if (!current || now - current.windowStart >= windowMs) {
    store.set(key, { count: 1, windowStart: now })
    return { allowed: true, remaining: limit - 1 }
  }

  if (current.count >= limit) {
    const retryAfterMs = windowMs - (now - current.windowStart)
    return { allowed: false, remaining: 0, retryAfterMs }
  }

  current.count++
  return { allowed: true, remaining: limit - current.count }
}

// Pre-configured profiles

/** 5 login attempts per 15 minutes per IP */
export const loginLimit = (ip: string) =>
  checkRateLimit("login:" + ip, 5, 15 * 60 * 1000)

/** 3 register attempts per hour per IP */
export const registerLimit = (ip: string) =>
  checkRateLimit("register:" + ip, 3, 60 * 60 * 1000)

/** 60 general API requests per minute per IP */
export const apiLimit = (ip: string) =>
  checkRateLimit("api:" + ip, 60, 60 * 1000)

// Guest booking profiles

/** 5 guest booking attempts per 15 minutes per IP */
export const guestBookingLimit = (ip: string) =>
  checkRateLimit("guest_book_ip:" + ip, 5, 15 * 60 * 1000)

/** 3 guest booking attempts per hour per email address */
export const guestBookingEmailLimit = (email: string) =>
  checkRateLimit("guest_book_email:" + email, 3, 60 * 60 * 1000)

/** 10 confirmation attempts per minute per IP */
export const confirmationLimit = (ip: string) =>
  checkRateLimit("confirm:" + ip, 10, 60 * 1000)
