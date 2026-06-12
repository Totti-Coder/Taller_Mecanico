import type { Metadata }        from "next"
import { auth }                   from "@/lib/auth"
import { redirect }               from "next/navigation"
import { getServiceCategories }   from "@/server/queries/service.queries"
import { GuestForm }              from "@/components/booking/guest-form"
import { addDays }                from "date-fns"
import { prisma }                 from "@/lib/prisma"
import { NavBar }                 from "@/components/layout/navbar"

export const metadata: Metadata = {
  title: "Reservar cita sin registro",
}

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Returns all booked slot ISO strings for the next 30 days,
 * merging authenticated AND confirmed/pending guest appointments.
 * Passed to the DatetimePicker so taken slots render as disabled.
 */
async function getAllBookedSlots(): Promise<string[]> {
  const from = new Date()
  const to   = addDays(from, 30)

  const [authRows, guestRows] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        scheduledAt: { gte: from, lte: to },
        status:      { notIn: ["CANCELLED"] },
      },
      select: { scheduledAt: true },
    }),
    prisma.guestAppointment.findMany({
      where: {
        scheduledAt: { gte: from, lte: to },
        status:      { in: ["CONFIRMED", "PENDING_CONFIRMATION"] },
      },
      select: { scheduledAt: true },
    }),
  ])

  return [
    ...authRows.map(r  => r.scheduledAt.toISOString()),
    ...guestRows.map(r => r.scheduledAt.toISOString()),
  ]
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ReservePage() {
  // Authenticated users go straight to the full booking flow
  const session = await auth()
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/book")
  }

  const [categories, bookedSlots] = await Promise.all([
    getServiceCategories(),
    getAllBookedSlots(),
  ])

  return (
    <div className="flex min-h-screen flex-col bg-background">

      <NavBar />

      <main className="mx-auto w-full max-w-6xl px-6 pt-14 pb-8 md:px-10">
        <div className="mb-6">
          <h1 className="text-2xl font-black tracking-tight text-foreground">Reservar cita</h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Sin registro</p>
        </div>

        <GuestForm categories={categories} bookedSlots={bookedSlots} />

      </main>
    </div>
  )
}
