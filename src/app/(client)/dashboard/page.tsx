import type { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUpcomingByClient, getAppointmentsByClient } from "@/server/queries/appointment.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { HistoryColumn } from "@/components/shared/history-column"
import { BookedBanner } from "@/components/shared/booked-banner"
import { CancelAppointmentButton } from "@/components/shared/cancel-appointment-button"
import { Car, CalendarPlus, Clock } from "lucide-react"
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
  const params = await searchParams

  const [upcoming, all] = await Promise.all([
    getUpcomingByClient(session.user.id),
    getAppointmentsByClient(session.user.id),
  ])

  const next      = upcoming[0]
  const past      = all.filter((a) => a.status === "COMPLETED" || a.status === "CANCELLED")
  const firstName = (session.user.name ?? session.user.email ?? "").split(" ")[0]
  const cancellable = next && ["PENDING", "CONFIRMED"].includes(next.status)

  return (
    <div className="mx-auto max-w-6xl px-6 pt-14 pb-8 md:px-10">

      {params.booked && <BookedBanner shopName={WORKSHOP.shortName} />}

      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Hola, {firstName}</h1>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Mis citas</p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-start md:gap-20">

        {/* Left: próxima cita */}
        <div className="md:sticky md:top-8 md:max-h-[70vh] md:overflow-y-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Tu Próxima Cita</p>

          {next ? (
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-1.5 rounded-full bg-primary transition-all"
                  style={{ width: next.status === "COMPLETED" ? "100%" : next.status === "IN_PROGRESS" ? "65%" : next.status === "CONFIRMED" ? "33%" : "10%" }}
                />
              </div>
              <p className="mb-1 text-lg font-black capitalize text-foreground">
                {format(new Date(next.scheduledAt), "EEEE d 'de' MMMM", { locale: es })}
              </p>
              <p className="mb-4 text-3xl font-black tracking-tight text-primary">
                {format(new Date(next.scheduledAt), "HH:mm'h'", { locale: es })}
              </p>
              <p className="mb-4 text-base font-semibold text-foreground/80">{next.service.name}</p>
              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5" /> {next.vehicle.licensePlate}
                </span>
                <StatusBadge status={next.status} />
              </div>
              {cancellable && (
                <div className="mt-4 border-t border-border pt-4">
                  <CancelAppointmentButton appointmentId={next.id} />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden">
              {/* CTA principal */}
              <div className="flex flex-col items-center p-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
                  <CalendarPlus className="h-7 w-7 text-primary" />
                </div>
                <p className="mb-1 text-base font-semibold text-foreground/70">Sin citas programadas</p>
                <p className="mb-6 text-xs text-muted-foreground">Reserva tu próxima visita al taller en segundos</p>
                <Link
                  href="/book"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Reservar cita
                </Link>
              </div>

              {/* Horario */}
              <div className="border-t border-border px-6 py-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Horario del taller
                </div>
                <div className="space-y-2">
                  {[
                    { day: "Lunes – Viernes", hours: WORKSHOP.schedule.weekdays.split(": ")[1] },
                    { day: "Sábado",          hours: WORKSHOP.schedule.saturday.split(": ")[1] },
                    { day: "Domingo",         hours: WORKSHOP.schedule.sunday },
                  ].map(({ day, hours }) => (
                    <div key={day} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{day}</span>
                      <span className={hours === WORKSHOP.schedule.sunday ? "text-muted-foreground/50" : "text-foreground font-medium"}>
                        {hours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {upcoming.length > 1 && (
            <>
              <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Más citas</p>
              <div className="space-y-2">
                {upcoming.slice(1).map((appt) => {
                  const isCancellable = ["PENDING", "CONFIRMED"].includes(appt.status)
                  return (
                    <div
                      key={appt.id}
                      className="rounded-2xl border border-border bg-card px-4 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{appt.service.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(appt.scheduledAt), "d MMM · HH:mm'h'", { locale: es })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {appt.vehicle.brand} {appt.vehicle.model} · {appt.vehicle.licensePlate}
                          </p>
                        </div>
                        <StatusBadge status={appt.status} />
                      </div>
                      {isCancellable && (
                        <div className="mt-3 border-t border-border pt-3">
                          <CancelAppointmentButton appointmentId={appt.id} />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Right: historial */}
        {past.length > 0 && <HistoryColumn appointments={past} />}
      </div>

    </div>
  )
}
