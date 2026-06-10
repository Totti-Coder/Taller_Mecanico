/**
 * POST /api/cron/expire-pending
 *
 * Cron job that atomically expires PENDING_CONFIRMATION guest appointments
 * that have exceeded the 10-minute TTL.
 *
 * Caller: any scheduler (Vercel Cron, Railway Cron, GitHub Actions, etc.)
 * Authentication: Bearer <CRON_SECRET> in Authorization header.
 *
 * Security properties:
 *   • Authenticated with a shared secret (not a JWT — this is server-to-server).
 *   • Uses Prisma updateMany → single atomic SQL UPDATE, no race conditions.
 *   • Nullifies tokenHash on expired records to revoke in-flight confirmations.
 *   • Returns count of expired records for monitoring.
 *   • POST-only to prevent accidental browser triggering (no GET).
 *
 * ISO 27001 A.12.1.3 — Capacity management / scheduled maintenance
 */

import { NextRequest, NextResponse } from "next/server"
import { expirePendingGuest }         from "@/server/queries/guest-appointment.queries"
import { audit }                      from "@/lib/audit"
import { CONFIRMATION_TTL_SECONDS }   from "@/lib/token"

const CRON_SECRET = process.env.CRON_SECRET

export async function POST(req: NextRequest): Promise<NextResponse> {
  // ── 1. Authenticate caller ──────────────────────────────────────────────
  if (!CRON_SECRET) {
    console.error("[cron/expire-pending] CRON_SECRET is not set")
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 })
  }

  const authHeader = req.headers.get("authorization")
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // ── 2. Compute cutoff ──────────────────────────────────────────────────
  // cutoff = now - TTL  (same TTL used when signing tokens)
  const cutoff = new Date(Date.now() - CONFIRMATION_TTL_SECONDS * 1000)

  // ── 3. Atomic expiry ───────────────────────────────────────────────────
  let expiredCount = 0
  try {
    expiredCount = await expirePendingGuest(cutoff)
  } catch (err) {
    console.error("[cron/expire-pending] DB error:", err)
    return NextResponse.json({ error: "Database error" }, { status: 500 })
  }

  // ── 4. Audit ────────────────────────────────────────────────────────────
  if (expiredCount > 0) {
    await audit({
      action:  "GUEST_APPOINTMENT_EXPIRE",
      success: true,
      detail:  {
        expiredCount,
        cutoff: cutoff.toISOString(),
      },
    })
  }

  return NextResponse.json({
    ok:      true,
    expired: expiredCount,
    cutoff:  cutoff.toISOString(),
  })
}

// Reject all other methods
export function GET()    { return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 }) }
export function PUT()    { return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 }) }
export function DELETE() { return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 }) }
