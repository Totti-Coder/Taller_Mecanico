import type { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getUpcomingByClient, getAppointmentsByClient } from "@/server/queries/appointment.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { CalendarPlus, Car, CheckCircle2, XCircle, ArrowRight } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { WORKSHOP } from "@/lib/constants"

export const metadata: Metadata = { title: "Inicio" }

function getWorkshopStatus() {
  const now  = new Date()
  const hour = now.getHours()
  const day  = now.getDay()

  if (day === 0) return { open: false, line1: "Cerrado hoy (Domingo)", line2: "Abrimos el lunes a las 9:00h" }
  if (day === 6) {
    if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.satClose)
      return { open: true,  line1: "Abierto — Sábado", line2: `Cierra a las ${WORKSHOP.hours.satClose}:00h` }
    return { open: false, line1: "Cerrado (Sábado tarde)", line2: "Abrimos el lunes a las 9:00h" }
  }
  if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.close)
    return { open: true,  line1: "Abierto", line2: `Cierra a las ${WORKSHOP.hours.close}:00h` }
  if (hour < WORKSHOP.hours.open)
    return { open: false, line1: "Cerrado ahora", line2: `Abre hoy a las ${WORKSHOP.hours.open}:00h` }
  return { open: false, line1: "Cerrado", line2: "Abrimos mañana a las 9:00h" }
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>
}) {
  const session = await auth()
  const params  = await searchParams
  const ws      = getWorkshopStatus()

  const [upcoming, all] = await Promise.all([
    getUpcomingByClient(session!.user.id),
    getAppointmentsByClient(session!.user.id),
  ])

  const next = upcoming[0]
  const past = all.filter((a) => a.status === "COMPLETED" || a.status === "CANCELLED")

  return (
    <div className="mx-auto max-w-lg px-4 py-6">

      {/* Booked confirmation banner */}
      {params.booked && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-500/25 bg-green-500/[0.08] p-3 text-sm font-medium text-green-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          ¡Cita reservada! Te esperamos en {WORKSHOP.shortName}.
        </div>
      )}

      {/* Workshop header */}
      <div className="mb-6">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Panel</p>
        <h1 className="text-2xl font-black tracking-tight text-white">{WORKSHOP.shortName}</h1>
      </div>

      {/* Workshop status */}
      <div className="mb-4 rounded-2xl border border-white/[0.07] bg-card p-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/30">Estado del taller</p>
        <div className="flex items-center gap-2.5">
          {ws.open
            ? <CheckCircle2 className="h-5 w-5 text-green-400" />
            : <XCircle      className="h-5 w-5 text-white/30" />}
          <p className={`text-lg font-bold ${ws.open ? "text-green-400" : "text-white/60"}`}>{ws.line1}</p>
        </div>
        <p className="mt-1 text-sm text-white/30">{ws.line2}</p>
      </div>

      {/* Quick actions */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        {/* CTA primary — Agendar cita */}
        <Link href="/book"
          className="group relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-primary p-5 text-sm font-bold text-white transition-all hover:bg-primary/90 active:scale-95">
          <CalendarPlus className="h-7 w-7" />
          <span className="text-xs uppercase tracking-widest">Pedir Cita</span>
        </Link>
        <Link href="/vehicles"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-card p-5 text-sm font-bold text-white/60 transition-all hover:border-primary/25 hover:text-white active:scale-95">
          <Car className="h-7 w-7" />
          <span className="text-xs uppercase tracking-widest">Mi Coche</span>
        </Link>
      </div>

      {/* Next appointment */}
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">Tu Próxima Cita</p>
      {next ? (
        <div className="mb-6 rounded-2xl border border-white/[0.07] bg-card p-4">
          {/* Status progress strip */}
          <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-1 rounded-full bg-primary"
              style={{ width: next.status === "COMPLETED" ? "100%" : next.status === "IN_PROGRESS" ? "65%" : next.status === "CONFIRMED" ? "33%" : "10%" }} />
          </div>
          <p className="mb-0.5 text-sm font-bold text-primary">
            {format(new Date(next.scheduledAt), "EEEE d MMM · HH:mm'h'", { locale: es })}
          </p>
          <p className="font-bold text-white">{next.service.name}</p>
          <div className="mt-2 flex items-center justify-between text-xs text-white/40">
            <span className="flex items-center gap-1.5">
              <Car className="h-3.5 w-3.5" /> {next.vehicle.licensePlate}
            </span>
            <StatusBadge status={next.status} />
          </div>
        </div>
      ) : (
        <div className="mb-6 rounded-2xl border border-dashed border-white/[0.07] p-6 text-center">
          <p className="text-sm text-white/30">No tienes citas próximas</p>
          <Link href="/book" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
            Reservar ahora <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* More upcoming */}
      {upcoming.length > 1 && (
        <>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">Más citas</p>
          <div className="mb-6 space-y-2">
            {upcoming.slice(1).map((appt) => (
              <div key={appt.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-card px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">{appt.service.name}</p>
                  <p className="text-xs text-white/30">
                    {format(new Date(appt.scheduledAt), "d MMM · HH:mm'h'", { locale: es })} · {appt.vehicle.licensePlate}
                  </p>
                </div>
                <StatusBadge status={appt.status} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* History */}
      {past.length > 0 && (
        <>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">Historial</p>
          <div className="space-y-2">
            {past.slice(0, 5).map((appt) => (
              <div key={appt.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-card/50 px-4 py-3 opacity-60">
                <div>
                  <p className="text-sm font-medium text-white">{appt.service.name}</p>
                  <p className="text-xs text-white/30">
                    {format(new Date(appt.scheduledAt), "dd/MM/yyyy", { locale: es })} · {appt.vehicle.licensePlate}
                  </p>
                </div>
                <StatusBadge status={appt.status} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
