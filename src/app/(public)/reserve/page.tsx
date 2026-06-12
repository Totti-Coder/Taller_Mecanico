import type { Metadata }        from "next"
import Link                       from "next/link"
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

      {/* Content */}
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <div className="mb-7">
          <h1 className="mb-1 text-xl font-black text-white">Reserva tu cita</h1>
          <p className="text-sm text-white/40">
            Sin registro. Recibirás un enlace para confirmar tu reserva en esta misma pantalla.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-card p-5">
          <GuestForm categories={categories} bookedSlots={bookedSlots} />
        </div>

        <p className="mt-4 text-center text-sm text-white/50">
          ¿Eres nuevo?{" "}
          <Link href="/register" className="font-semibold text-white/80 hover:text-white hover:underline">
            Crea una cuenta gratis
          </Link>
        </p>
      </main>
    </div>
  )
}
