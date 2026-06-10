/**
 * Input sanitisation utilities.
 *
 * Defence-in-depth layer that runs AFTER Zod validation.
 * React already escapes HTML on render, but we sanitise before DB storage
 * to prevent stored-XSS and injection payloads reaching the database.
 *
 * ISO 27001 A.14.2.5 — Secure system engineering principles
 */

// Characters that are dangerous in HTML/SQL context
const HTML_CHARS_RE = /[<>"'`]/g

const HTML_ESCAPES: Record<string, string> = {
  "<":  "&lt;",
  ">":  "&gt;",
  '"':  "&quot;",
  "'":  "&#x27;",
  "`":  "&#x60;",
}

/**
 * Escape HTML special characters.
 * Use on any string that might be rendered in HTML context.
 */
export function escapeHtml(input: string): string {
  return input.replace(HTML_CHARS_RE, (c) => HTML_ESCAPES[c] ?? c)
}

/**
 * Strip all HTML tags from a string (removes <script>, <img onerror=...>, etc.)
 */
export function stripTags(input: string): string {
  return input.replace(/<[^>]*>/g, "").trim()
}

/**
 * Sanitise a free-text field: strip tags + normalise whitespace.
 * Use for name, notes, descriptions stored in the DB.
 */
export function sanitizeText(input: string): string {
  return stripTags(input)
    .replace(/\s+/g, " ")   // collapse multiple spaces/newlines
    .slice(0, 2000)          // hard length cap before DB write
    .trim()
}

/**
 * Sanitise a short identifier field (name, brand, model).
 * Strips tags, limits length, removes control characters.
 */
export function sanitizeShort(input: string, maxLen = 100): string {
  return stripTags(input)
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, "") // remove control chars
    .slice(0, maxLen)
    .trim()
}

/**
 * Sanitise a licence plate: uppercase only, alphanumeric + hyphens.
 */
export function sanitizePlate(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9\-]/g, "").slice(0, 10)
}

/**
 * Sanitise an email: lowercase + trim (do NOT strip < > to avoid breaking valid emails).
 */
export function sanitizeEmail(input: string): string {
  return input.toLowerCase().trim().slice(0, 254)
}

/**
 * Sanitise a numeric string (year, mileage).
 * Returns null if not a valid integer.
 */
export function sanitizeInteger(input: unknown): number | null {
  const n = Number(input)
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) return null
  return n
}
