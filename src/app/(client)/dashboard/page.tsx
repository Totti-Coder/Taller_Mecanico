import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUpcomingByClient, getAppointmentsByClient } from "@/server/queries/appointment.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { HistoryList } from "@/components/shared/history-list"
import { Car, CheckCircle2, ArrowRight } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { WORKSHOP } from "@/lib/constants"

export const metadata: Metadata = { title: "Inicio" }


export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ booked?: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) redirect("/")
  const params  = await searchParams

  const [upcoming, all] = await Promise.all([
    getUpcomingByClient(session.user.id),
    getAppointmentsByClient(session.user.id),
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




      {/* Next appointment */}
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/30">Tu Próxima Cita</p>
      {next ? (
        <div className="mb-6 rounded-3xl border border-white/[0.06] bg-card p-6">
          {/* Status progress strip */}
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className="h-1.5 rounded-full bg-primary transition-all"
              style={{ width: next.status === "COMPLETED" ? "100%" : next.status === "IN_PROGRESS" ? "65%" : next.status === "CONFIRMED" ? "33%" : "10%" }} />
          </div>
          <p className="mb-1 text-lg font-black capitalize text-white">
            {format(new Date(next.scheduledAt), "EEEE d 'de' MMMM", { locale: es })}
          </p>
          <p className="mb-4 text-3xl font-black tracking-tight text-primary">
            {format(new Date(next.scheduledAt), "HH:mm'h'", { locale: es })}
          </p>
          <p className="mb-4 text-base font-semibold text-white/80">{next.service.name}</p>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-white/40">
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
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/30">Más citas</p>
          <div className="mb-6 space-y-2">
            {upcoming.slice(1).map((appt) => (
              <div key={appt.id}
                className="flex items-center justify-between rounded-2xl border border-white/[0.04] bg-white/[0.02] px-5 py-6">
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
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/30">Historial</p>
          <HistoryList appointments={past} />
        </>
      )}
      <div className="h-32" />
    </div>
  )
}
