import { prisma } from "@/lib/prisma"
import { startOfDay, endOfDay, addDays } from "date-fns"

// ── Shared include ─────────────────────────────────────────────────────────

const guestInclude = {
  service: { include: { category: true } },
} as const

// ── Admin queries ──────────────────────────────────────────────────────────

/**
 * Guest appointments for a date range — used in admin panel.
 * Only ADMIN-accessible; enforce at the route/layout level.
 */
export function getGuestAppointmentsByDate(date: Date) {
  return prisma.guestAppointment.findMany({
    where: {
      scheduledAt: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
      status: { notIn: ["EXPIRED", "CANCELLED"] },
    },
    include: guestInclude,
    orderBy: { scheduledAt: "asc" },
  })
}

/** Count pending-confirmation guest appointments for admin badge */
export function getPendingGuestCount() {
  return prisma.guestAppointment.count({
    where: { status: "PENDING_CONFIRMATION" },
  })
}

// ── Slot conflict helpers ──────────────────────────────────────────────────

/**
 * All confirmed/pending guest appointment slots in a date range.
 * Used to block those slots in the booking calendar for ALL users.
 */
export async function getGuestBookedSlotsRange(from: Date, to: Date): Promise<string[]> {
  const rows = await prisma.guestAppointment.findMany({
    where: {
      scheduledAt: { gte: from, lte: to },
      status: { in: ["CONFIRMED", "PENDING_CONFIRMATION"] },
    },
    select: { scheduledAt: true },
  })
  return rows.map(r => r.scheduledAt.toISOString())
}

// ── Cron helpers ───────────────────────────────────────────────────────────

/**
 * Atomically expire all PENDING_CONFIRMATION appointments older than `cutoff`.
 * Returns the count of expired records.
 *
 * Race-condition safe: uses DB-level updateMany (single SQL UPDATE statement).
 * Nullifying tokenHash revokes any in-flight confirmation attempts.
 */
export async function expirePendingGuest(cutoff: Date): Promise<number> {
  const result = await prisma.guestAppointment.updateMany({
    where: {
      status: "PENDING_CONFIRMATION",
      OR: [
        { createdAt: { lt: cutoff } },
        { tokenExpiresAt: { lt: new Date(), not: null } },
      ],
    },
    data: {
      status:         "EXPIRED",
      tokenHash:      null,
      tokenExpiresAt: null,
    },
  })
  return result.count
}

// ── Default booked-slots query for the next 30 days ───────────────────────

export function getGuestSlotsNext30Days() {
  const from = new Date()
  const to   = addDays(from, 30)
  return getGuestBookedSlotsRange(from, to)
}
