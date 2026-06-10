import type { Metadata }        from "next"
import Link                       from "next/link"
import { auth }                   from "@/lib/auth"
import { redirect }               from "next/navigation"
import { getServiceCategories }   from "@/server/queries/service.queries"
import { GuestForm }              from "@/components/booking/guest-form"
import { addDays }                from "date-fns"
import { prisma }                 from "@/lib/prisma"
import { Wrench }                 from "lucide-react"
import { WORKSHOP }               from "@/lib/constants"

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

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
              <Wrench className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-bold tracking-tight text-white">
              {WORKSHOP.name}
            </span>
          </Link>
          <Link
            href="/login"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-white/40 transition-colors hover:text-white"
          >
            Iniciar sesión
          </Link>
        </div>
      </header>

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

        <p className="mt-4 text-center text-xs text-white/25">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Inicia sesión
          </Link>{" "}
          para gestionar todas tus citas.
        </p>
      </main>
    </div>
  )
}
