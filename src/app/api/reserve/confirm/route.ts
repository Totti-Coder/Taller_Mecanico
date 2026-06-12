/**
 * GET /api/reserve/confirm?t=<token>
 *
 * Idempotent confirmation endpoint for guest appointments.
 *
 * Security properties:
 *   • Rate-limited per IP (10 req/min) before any token processing.
 *   • Token signature verified with HMAC-SHA256 (timing-safe comparison).
 *   • DB lookup uses tokenHash (SHA-256 of token) — raw token never queried.
 *   • Atomic transaction: read + status check + update in a single DB round-trip.
 *   • Idempotent: already-confirmed appointments return success without side effects.
 *   • Token is nullified after use — one-time consumption.
 *   • Error responses use generic messages (no oracle leakage).
 *
 * ISO 27001 A.9.4.2 — Secure log-on procedures
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma }                    from "@/lib/prisma"
import { verifyConfirmationToken, hashToken } from "@/lib/token"
import { audit }                     from "@/lib/audit"
import { confirmationLimit }         from "@/lib/rate-limit"

function getIP(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  )
}

function errorRedirect(req: NextRequest, code: string): NextResponse {
  return NextResponse.redirect(
    new URL(`/reserve/confirm?error=${code}`, req.url)
  )
}

async function handleConfirmation(req: NextRequest, rawToken: string | null): Promise<NextResponse> {
  const ip = getIP(req)

  // ── 1. Rate limiting ──────────────────────────────────────────────────────
  const rl = confirmationLimit(ip)
  if (!rl.allowed) {
    await audit({
      action:    "RATE_LIMITED",
      ipAddress: ip,
      success:   false,
      detail:    { context: "confirmation_endpoint" },
    })
    return errorRedirect(req, "rate_limited")
  }

  // ── 2. Extract token ──────────────────────────────────────────────────────
  if (!rawToken) return errorRedirect(req, "missing_token")

  // ── 3. Verify HMAC signature + expiry ─────────────────────────────────────
  const payload = verifyConfirmationToken(rawToken)
  if (!payload) {
    await audit({
      action:    "CONFIRMATION_INVALID_TOKEN",
      ipAddress: ip,
      success:   false,
      detail:    { reason: "invalid_signature_or_expired" },
    })
    return errorRedirect(req, "invalid_token")
  }

  // ── 4. Hash for DB lookup ─────────────────────────────────────────────────
  // We never store or query the raw token — only its SHA-256 hash.
  const tokenHash = hashToken(rawToken)

  // ── 5. Atomic confirmation ────────────────────────────────────────────────
  let appointmentId: string | null = null

  try {
    const result = await prisma.$transaction(async (tx) => {
      const appt = await tx.guestAppointment.findUnique({
        where:  { id: payload.sub },
        select: { id: true, status: true, tokenHash: true },
      })

      if (!appt) return { outcome: "not_found" as const }

      // Idempotent: already confirmed → succeed silently
      if (appt.status === "CONFIRMED") return { outcome: "already_confirmed" as const, id: appt.id }

      // Token mismatch (replayed or rotated)
      if (appt.tokenHash !== tokenHash) return { outcome: "hash_mismatch" as const }

      // Expired or cancelled by admin
      if (appt.status === "EXPIRED" || appt.status === "CANCELLED") {
        return { outcome: "expired_or_cancelled" as const }
      }

      // Confirm and nullify token (one-time use)
      const updated = await tx.guestAppointment.update({
        where: { id: appt.id },
        data: {
          status:         "CONFIRMED",
          confirmedAt:    new Date(),
          tokenHash:      null,     // revoke token immediately
          tokenExpiresAt: null,
        },
        select: { id: true },
      })

      return { outcome: "confirmed" as const, id: updated.id }
    })

    switch (result.outcome) {
      case "confirmed":
      case "already_confirmed":
        appointmentId = result.id
        break

      case "not_found":
      case "hash_mismatch":
        await audit({
          action:    "CONFIRMATION_INVALID_TOKEN",
          ipAddress: ip,
          success:   false,
          detail:    { reason: result.outcome },
        })
        return errorRedirect(req, "invalid_token")

      case "expired_or_cancelled":
        return errorRedirect(req, "expired")
    }
  } catch (err) {
    console.error("[confirm] transaction error:", err)
    return errorRedirect(req, "server_error")
  }

  // ── 6. Audit success ──────────────────────────────────────────────────────
  await audit({
    action:    "GUEST_APPOINTMENT_CONFIRM",
    ipAddress: ip,
    resource:  `guest_appointment:${appointmentId}`,
    success:   true,
  })

  return NextResponse.redirect(
    new URL(`/reserve/confirmed?id=${appointmentId}`, req.url)
  )
}

/** GET — legacy support for direct email links (token in URL, unavoidable) */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const rawToken = req.nextUrl.searchParams.get("t")
  return handleConfirmation(req, rawToken)
}

/** POST — called from the confirmation page button (token in body, not in logs) */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const body     = await req.formData()
  const rawToken = body.get("t") as string | null
  return handleConfirmation(req, rawToken)
}
