/**
 * Confirmation token system — HMAC-SHA256 over a structured payload.
 *
 * Design decisions:
 *   • No external JWT library — uses Node.js built-in `crypto`.
 *   • Token format: base64url(JSON payload) + "." + base64url(HMAC-SHA256 signature).
 *   • DB stores SHA-256(raw token), never the token itself (defense-in-depth).
 *   • Signature comparison uses timingSafeEqual to prevent timing attacks.
 *   • Token is one-time use: nullified in DB after confirmation.
 *   • TTL is enforced both in the payload (exp) and in the DB (tokenExpiresAt).
 *
 * ISO 27001 A.10.1 — Cryptographic controls
 */

import { createHmac, createHash, randomBytes, timingSafeEqual } from "crypto"

export const CONFIRMATION_TTL_SECONDS = 600 // 10 minutes

// ── Secret validation ─────────────────────────────────────────────────────

function getSecret(): string {
  const s = process.env.CONFIRMATION_TOKEN_SECRET
  if (!s || s.length < 32) {
    throw new Error(
      "[token] CONFIRMATION_TOKEN_SECRET must be set and ≥ 32 characters. " +
      "Generate one with: openssl rand -hex 32"
    )
  }
  return s
}

// ── Payload shape ─────────────────────────────────────────────────────────

export interface ConfirmationPayload {
  /** GuestAppointment.id (UUID v4) */
  sub: string
  /** Unique token instance ID — prevents replay of a previously valid token */
  jti: string
  iat: number
  exp: number
}

// ── Public API ────────────────────────────────────────────────────────────

/**
 * Signs a confirmation token for the given appointment ID.
 *
 * @returns token  — Opaque string to send to the client (URL-safe).
 * @returns hash   — SHA-256 of the token, to store in the database.
 * @returns expiresAt — Absolute expiry (for the DB tokenExpiresAt column).
 */
export function signConfirmationToken(appointmentId: string): {
  token: string
  hash: string
  expiresAt: Date
} {
  const secret = getSecret()
  const now    = Math.floor(Date.now() / 1000)
  const exp    = now + CONFIRMATION_TTL_SECONDS

  const payload: ConfirmationPayload = {
    sub: appointmentId,
    jti: randomBytes(16).toString("hex"),
    iat: now,
    exp,
  }

  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const sig        = createHmac("sha256", secret).update(payloadB64).digest("base64url")
  const token      = `${payloadB64}.${sig}`

  return {
    token,
    hash:      hashToken(token),
    expiresAt: new Date(exp * 1000),
  }
}

/**
 * Verifies a raw confirmation token.
 *
 * Returns the payload if the signature is valid and the token is not expired.
 * Returns null for ANY failure — intentionally opaque to prevent oracle attacks.
 */
export function verifyConfirmationToken(token: string): ConfirmationPayload | null {
  try {
    const secret = getSecret()
    const dotIdx = token.lastIndexOf(".")
    if (dotIdx < 1) return null

    const payloadB64 = token.slice(0, dotIdx)
    const sig        = token.slice(dotIdx + 1)

    // Recompute expected signature
    const expected = createHmac("sha256", secret).update(payloadB64).digest("base64url")

    // Timing-safe comparison — prevents timing side-channel attacks
    const sigBuf = Buffer.from(sig,      "base64url")
    const expBuf = Buffer.from(expected, "base64url")

    if (sigBuf.length !== expBuf.length) return null
    if (!timingSafeEqual(sigBuf, expBuf)) return null

    // Decode and validate payload
    const data: ConfirmationPayload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    )

    if (
      typeof data.sub !== "string" || !data.sub ||
      typeof data.jti !== "string" || !data.jti ||
      typeof data.exp !== "number"
    ) return null

    // Enforce expiry at the application layer (double-check vs DB tokenExpiresAt)
    if (data.exp < Math.floor(Date.now() / 1000)) return null

    return data
  } catch {
    // JSON parse errors, encoding errors, etc. → treat as invalid
    return null
  }
}

/**
 * Computes the SHA-256 hash of a raw token for database lookup.
 * Used to retrieve the appointment without exposing the raw token in the DB.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}
