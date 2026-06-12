import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { getVehicleWithHistory } from "@/server/queries/vehicle.queries"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import {
  ArrowLeft, Car, Gauge, Fuel, Calendar,
  Wrench, CheckCircle2, Clock, XCircle,
  FileText, Euro, TrendingUp, CalendarClock,
} from "lucide-react"

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

const STATUS_CONFIG = {
  COMPLETED:   { label: "Completada",  color: "text-emerald-700", bg: "bg-emerald-100 border-emerald-300",     dot: "bg-emerald-500",          ring: "border-emerald-400/40 bg-emerald-500/10", icon: CheckCircle2 },
  CONFIRMED:   { label: "Confirmada",  color: "text-sky-700",     bg: "bg-sky-100 border-sky-300",             dot: "bg-sky-500",              ring: "border-sky-400/40 bg-sky-500/10",         icon: CheckCircle2 },
  PENDING:     { label: "Pendiente",   color: "text-amber-700",   bg: "bg-amber-100 border-amber-300",         dot: "bg-amber-500",            ring: "border-amber-400/40 bg-amber-500/10",     icon: Clock },
  IN_PROGRESS: { label: "En curso",    color: "text-primary",     bg: "bg-primary/10 border-primary/30",       dot: "bg-primary",              ring: "border-primary/40 bg-primary/10",         icon: Wrench },
  CANCELLED:   { label: "Cancelada",   color: "text-muted-foreground", bg: "bg-muted border-border",           dot: "bg-muted-foreground/40",  ring: "border-border bg-muted/50",               icon: XCircle },
} as const

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }  = await params
  const session = await auth()
  const vehicle = await getVehicleWithHistory(id, session!.user.id)

  if (!vehicle) notFound()

  const completed   = vehicle.appointments.filter(a => a.status === "COMPLETED")
  const upcoming    = vehicle.appointments.filter(a => !["COMPLETED", "CANCELLED"].includes(a.status))
  const totalSpent  = completed.reduce((sum, a) => sum + (a.service.price ?? 0), 0)

  let lastYear: number | null = null

  return (
    <div className="mx-auto max-w-lg px-4 py-6">

      {/* Back */}
      <Link
        href="/vehicles"
        className="group mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        Mis vehículos
      </Link>

      {/* ── Hero card ─────────────────────────────────────────────────────── */}
      <div className="relative mb-4 overflow-hidden rounded-3xl border border-border bg-card p-6">

        {/* Red glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-primary/[0.07] blur-2xl" />

        {/* Top line accent */}
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative z-10">
          {/* Brand + icon */}
          <div className="mb-4 flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {vehicle.brand}
              </p>
              <h1 className="mt-0.5 text-4xl font-black tracking-tight text-foreground">
                {vehicle.model}
              </h1>
            </div>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/[0.08]">
              <Car className="h-8 w-8 text-primary" />
            </div>
          </div>

          {/* License plate */}
          <div className="mb-5 inline-flex items-center overflow-hidden rounded-lg border border-border bg-muted/40 shadow-sm">
            <div className="border-r border-border bg-primary/10 px-2 py-1.5">
              <span className="text-[10px] font-black tracking-widest text-primary">ES</span>
            </div>
            <span className="px-3 py-1.5 font-mono text-sm font-bold tracking-widest text-foreground">
              {vehicle.licensePlate}
            </span>
          </div>

          {/* Specs */}
          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 text-muted-foreground/50" />
              {vehicle.year}
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
              <Fuel className="h-3 w-3 text-muted-foreground/50" />
              {FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
            </div>
            {vehicle.mileage != null && (
              <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
                <Gauge className="h-3 w-3 text-muted-foreground/50" />
                {vehicle.mileage.toLocaleString("es-ES")} km
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-center">
          <CheckCircle2 className="mx-auto mb-1 h-4 w-4 text-emerald-500" />
          <p className="text-2xl font-black text-emerald-600">{completed.length}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600/60">Completadas</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-center">
          <CalendarClock className="mx-auto mb-1 h-4 w-4 text-amber-500" />
          <p className="text-2xl font-black text-amber-600">{upcoming.length}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-600/60">Próximas</p>
        </div>
        <div className="rounded-2xl border border-border bg-muted/40 p-3 text-center">
          <TrendingUp className="mx-auto mb-1 h-4 w-4 text-muted-foreground/50" />
          <p className="text-2xl font-black text-foreground">{totalSpent > 0 ? `${totalSpent.toFixed(0)}€` : vehicle.appointments.length}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{totalSpent > 0 ? "Invertido" : "Total"}</p>
        </div>
      </div>

      {/* ── Timeline ──────────────────────────────────────────────────────── */}
      {vehicle.appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/40">
            <Wrench className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <p className="font-bold text-muted-foreground">Sin historial aún</p>
          <p className="mt-1 text-sm text-muted-foreground/60">Las citas realizadas aparecerán aquí</p>
        </div>
      ) : (
        <div>
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Historial completo · {vehicle.appointments.length} {vehicle.appointments.length === 1 ? "cita" : "citas"}
          </p>

          <div className="relative space-y-2 pl-6">
            {/* Vertical line */}
            <div className="pointer-events-none absolute bottom-6 left-[9px] top-1 w-px bg-gradient-to-b from-primary/30 via-border to-transparent" />

            {vehicle.appointments.map((appt) => {
              const cfg  = STATUS_CONFIG[appt.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.PENDING
              const Icon = cfg.icon
              const year = new Date(appt.scheduledAt).getFullYear()
              const showYear = year !== lastYear
              if (showYear) lastYear = year

              const isCancelled = appt.status === "CANCELLED"
              const isUpcoming  = !["COMPLETED", "CANCELLED"].includes(appt.status)

              return (
                <div key={appt.id}>
                  {/* Year separator */}
                  {showYear && (
                    <div className="relative mb-3 mt-4 first:mt-0 flex items-center gap-3 pl-0">
                      <span className="text-[11px] font-black tracking-widest text-muted-foreground/40">{year}</span>
                      <div className="h-px flex-1 bg-border" />
                    </div>
                  )}

                  <div className="relative">
                    {/* Timeline dot */}
                    <div className={`absolute -left-6 top-4 flex h-4 w-4 items-center justify-center rounded-full border ${cfg.ring}`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${cfg.dot} ${isUpcoming ? "animate-pulse" : ""}`} />
                    </div>

                    {/* Card */}
                    <div className={`rounded-2xl border p-4 transition-all ${
                      isCancelled
                        ? "border-border bg-muted/20"
                        : isUpcoming
                        ? "border-primary/20 bg-primary/[0.04]"
                        : "border-border bg-card hover:border-border/80"
                    }`}>

                      {/* Header row */}
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className={`truncate font-bold leading-tight ${isCancelled ? "text-muted-foreground" : "text-foreground"}`}>
                            {appt.service.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground/60">
                            {format(new Date(appt.scheduledAt), "EEEE d MMM yyyy · HH:mm'h'", { locale: es })}
                          </p>
                        </div>
                        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.color}`}>
                          <Icon className="h-2.5 w-2.5" />
                          {cfg.label}
                        </span>
                      </div>

                      {/* Category + price */}
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {appt.service.category.name}
                        </span>
                        {appt.service.price != null && (
                          <span className="flex items-center gap-0.5 text-xs font-bold text-foreground/60">
                            <Euro className="h-3 w-3" />
                            {appt.service.price.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Mechanic report */}
                      {appt.adminNotes && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-muted/30">
                          <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5">
                            <FileText className="h-3 w-3 text-muted-foreground/40" />
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                              Informe del mecánico
                            </span>
                          </div>
                          <p className="px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                            {appt.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
