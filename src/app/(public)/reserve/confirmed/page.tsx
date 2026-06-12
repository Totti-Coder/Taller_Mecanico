import type { Metadata }  from "next"
import Link               from "next/link"
import { notFound }       from "next/navigation"
import { prisma }         from "@/lib/prisma"
import { Wrench, CheckCircle2, Car, Clock, CalendarCheck } from "lucide-react"
import { format }         from "date-fns"
import { es }             from "date-fns/locale"
import { WORKSHOP }       from "@/lib/constants"

export const metadata: Metadata = { title: "Cita confirmada" }

export default async function ConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const { id } = await searchParams
  if (!id) notFound()

  // Only expose confirmed appointments — never PENDING/EXPIRED
  const appt = await prisma.guestAppointment.findUnique({
    where:   { id, status: "CONFIRMED" },
    include: { service: { include: { category: true } } },
  })

  if (!appt) notFound()

  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
              <Wrench className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-bold tracking-tight text-foreground">{WORKSHOP.name}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 py-10 text-center">

        {/* Success icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-green-500/30 bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>

        <h1 className="mb-1 text-2xl font-black text-foreground">¡Cita confirmada!</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Tu reserva está registrada. Te esperamos en el taller.
        </p>

        {/* Appointment card */}
        <div className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/15 bg-primary/10">
              <Wrench className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground">{appt.service.name}</p>
              <p className="text-xs text-muted-foreground">{appt.service.category.name} · {appt.service.price.toFixed(2)} €</p>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <CalendarCheck className="h-4 w-4 shrink-0 text-primary/60" />
              <span className="font-semibold text-foreground">
                {format(new Date(appt.scheduledAt), "EEEE d 'de' MMMM yyyy", { locale: es })
                  .replace(/^\w/, c => c.toUpperCase())}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-primary/60" />
              <span className="text-foreground/70">
                {format(new Date(appt.scheduledAt), "HH:mm")} h
                {" · "}{appt.service.durationMin} min aprox.
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Car className="h-4 w-4 shrink-0 text-primary/60" />
              <span className="font-mono font-semibold text-foreground">{appt.plate}</span>
              <span className="text-muted-foreground/50">·</span>
              <span className="text-foreground/70">{appt.vehicleBrand} {appt.vehicleModel}</span>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground/70">Dirección</p>
            <p className="mt-0.5">{WORKSHOP.schedule.weekdays}</p>
            <p>{WORKSHOP.schedule.saturday}</p>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          Volver al inicio
        </Link>
      </main>
    </div>
  )
}
