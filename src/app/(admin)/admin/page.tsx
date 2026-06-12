import type { Metadata } from "next"
import Link from "next/link"
import { getNextAppointments, getStatusCounts, getAdminStats } from "@/server/queries/admin.queries"
import { StatusSelect } from "@/components/admin/status-select"
import { format, isToday, isTomorrow, startOfDay } from "date-fns"
import { es } from "date-fns/locale"
import {
  Car, User, Phone, ArrowRight,
  Users, Euro, CalendarCheck, Wrench,
} from "lucide-react"
import type { AppointmentStatus } from "@/types"

export const metadata: Metadata = { title: "Panel — Vilcon" }

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; dot: string; border: string }> = {
  PENDING:     { label: "Pendiente",   dot: "bg-yellow-400",  border: "border-yellow-400/20"  },
  CONFIRMED:   { label: "Confirmada",  dot: "bg-white",       border: "border-white/20"        },
  IN_PROGRESS: { label: "En proceso",  dot: "bg-blue-400",    border: "border-blue-400/20"     },
  COMPLETED:   { label: "Completada",  dot: "bg-green-400",   border: "border-green-400/20"    },
  CANCELLED:   { label: "Cancelada",   dot: "bg-red-400",     border: "border-red-400/20"      },
}

function relativeDay(date: Date): string {
  if (isToday(date))    return "Hoy"
  if (isTomorrow(date)) return "Mañana"
  return format(date, "EEEE d MMM", { locale: es })
}

type Appt = Awaited<ReturnType<typeof getNextAppointments>>[number]

function groupByDay(appts: Appt[]): [string, Appt[]][] {
  const map = new Map<string, Appt[]>()
  for (const a of appts) {
    const key = startOfDay(new Date(a.scheduledAt)).toISOString()
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(a)
  }
  return [...map.entries()]
}

export default async function AdminPage() {
  const [nextAppts, statusCounts, stats] = await Promise.all([
    getNextAppointments(10),
    getStatusCounts(),
    getAdminStats(),
  ])
  const grouped = groupByDay(nextAppts)
  const totalActive =
    (statusCounts.PENDING ?? 0) +
    (statusCounts.CONFIRMED ?? 0) +
    (statusCounts.IN_PROGRESS ?? 0)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      {/* Header */}
      <div className="sticky top-0 z-20 -mx-4 mb-8 flex items-end justify-between bg-background/80 px-4 pb-4 pt-4 backdrop-blur-md md:static md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Panel de control</p>
          <h1 className="text-2xl font-black tracking-tight text-white">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: es }).replace(/^\w/, c => c.toUpperCase())}
          </h1>
        </div>
        <Link
          href="/admin/appointments"
          className="hidden items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/[0.06] px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary/60 hover:bg-primary/10 sm:flex"
        >
          Ver todas las citas
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

        <Link href="/admin/appointments?status=COMPLETED" className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.06] p-4 transition-all hover:border-primary/40 hover:bg-primary/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/20 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
              <Euro className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-black text-white">
              {stats.totalRevenue >= 1000
                ? `${(stats.totalRevenue / 1000).toFixed(1)}k`
                : stats.totalRevenue.toFixed(0)}€
            </p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35">Ingresos totales</p>
            {stats.thisMonthRevenue > 0 && (
              <p className="mt-1 text-[10px] text-primary/70">+{stats.thisMonthRevenue.toFixed(0)}€ este mes</p>
            )}
          </div>
        </Link>

        <Link href="/admin/clients" className="relative overflow-hidden rounded-2xl border border-blue-500/15 bg-blue-500/[0.05] p-4 transition-all hover:border-blue-500/30 hover:bg-blue-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10">
              <Users className="h-4 w-4 text-blue-400" />
            </div>
            <p className="text-2xl font-black text-white">{stats.totalClients}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35">Clientes</p>
          </div>
        </Link>

        <Link href="/admin/vehicles" className="relative overflow-hidden rounded-2xl border border-purple-500/15 bg-purple-500/[0.05] p-4 transition-all hover:border-purple-500/30 hover:bg-purple-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-purple-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/25 bg-purple-500/10">
              <Car className="h-4 w-4 text-purple-400" />
            </div>
            <p className="text-2xl font-black text-white">{stats.totalVehicles}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35">Vehículos</p>
          </div>
        </Link>

        <Link href={`/admin/appointments?date=${format(new Date(), "yyyy-MM-dd")}`} className="relative overflow-hidden rounded-2xl border border-amber-500/15 bg-amber-500/[0.05] p-4 transition-all hover:border-amber-500/30 hover:bg-amber-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10">
              <CalendarCheck className="h-4 w-4 text-amber-400" />
            </div>
            <p className="text-2xl font-black text-white">{stats.todayAppointments}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/35">Citas hoy</p>
          </div>
        </Link>
      </div>

      {/* ── Status counters ────────────────────────────────────────────────── */}
      <div className="mb-10 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {(Object.entries(STATUS_CONFIG) as [AppointmentStatus, (typeof STATUS_CONFIG)[AppointmentStatus]][]).map(
          ([status, cfg], i, arr) => (
            <Link
              key={status}
              href={`/admin/appointments?status=${status}`}
              className={`group flex flex-col gap-2 rounded-xl border bg-white/[0.01] p-4 transition-all hover:bg-white/[0.03] sm:p-3 ${cfg.border} ${i === arr.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <div className={`h-1.5 w-5 rounded-full ${cfg.dot} opacity-60 transition-opacity group-hover:opacity-100`} />
              <span className="text-2xl font-black text-white sm:text-xl">{statusCounts[status] ?? 0}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/35 leading-tight sm:text-[9px]">{cfg.label}</span>
            </Link>
          )
        )}
      </div>

      {/* ── Upcoming appointments ──────────────────────────────────────────── */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[10px] font-semibold uppercase tracking-widest text-white/30">Próximas citas</h2>
        {totalActive > 0 && (
          <span className="rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-0.5 text-xs font-semibold text-primary">
            {totalActive} activas
          </span>
        )}
      </div>

      {nextAppts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.07] py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
            <Wrench className="h-5 w-5 text-white/15" />
          </div>
          <p className="text-sm font-semibold text-white/30">No hay citas próximas</p>
          <p className="mt-1 text-xs text-white/20">Las próximas citas activas aparecerán aquí</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([dayKey, appts]) => (
            <div key={dayKey}>
              <div className="mb-3 flex items-center gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">
                  {relativeDay(new Date(dayKey))}
                </span>
                <div className="h-px flex-1 bg-white/[0.06]" />
                <span className="text-[10px] text-white/20">
                  {appts.length} cita{appts.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
                {appts.map((appt, idx) => (
                  <div
                    key={appt.id}
                    className={`flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-primary/[0.03] sm:flex-row sm:items-center sm:justify-between${idx !== 0 ? " border-t border-white/[0.05]" : ""}`}
                  >
                    <div className="flex shrink-0 items-center gap-4">
                      <div className="w-12 text-center">
                        <span className="block font-mono text-base font-bold text-white">
                          {format(new Date(appt.scheduledAt), "HH:mm")}
                        </span>
                        <span className="block text-[9px] font-semibold uppercase tracking-wider text-white/25">
                          {appt.service.durationMin}min
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">{appt.service.name}</p>
                        <p className="text-xs text-white/40">
                          {appt.service.category.name} &middot; {appt.service.price.toFixed(2)} &euro;
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/40 sm:flex-col sm:items-end sm:gap-1">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" />{appt.client.name}</span>
                      {appt.client.phone && (
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{appt.client.phone}</span>
                      )}
                      <span className="font-mono text-white/60">{appt.vehicle.licensePlate}</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/admin/vehicle/${appt.vehicleId}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-primary/40 hover:text-primary"
                        title="Historial del vehículo"
                      >
                        <Car className="h-3.5 w-3.5" />
                      </Link>
                      <StatusSelect appointmentId={appt.id} currentStatus={appt.status as AppointmentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
