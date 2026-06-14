import type { Metadata } from "next"
import Link from "next/link"
import { getAdminStats, getMonthlyRevenue, getTopServices, getWeeklyAppointments } from "@/server/queries/admin.queries"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Car, ArrowRight, Users, Euro, CalendarCheck } from "lucide-react"
import { RevenueChart }  from "@/components/admin/revenue-chart"
import { WeeklyChart }   from "@/components/admin/weekly-chart"
import { ServicesChart } from "@/components/admin/services-chart"

export const metadata: Metadata = { title: "Panel — Vilcon" }

export default async function AdminPage() {
  const [stats, monthlyRevenue, weeklyAppts, topServices] = await Promise.all([
    getAdminStats(),
    getMonthlyRevenue(6),
    getWeeklyAppointments(8),
    getTopServices(6),
  ])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      {/* Header */}
      <div className="sticky top-0 z-20 -mx-4 mb-8 flex items-end justify-between bg-background/80 px-4 pb-4 pt-4 backdrop-blur-md md:static md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Panel de control</p>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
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
            <p className="text-2xl font-black text-foreground">
              {stats.totalRevenue >= 1000
                ? `${(stats.totalRevenue / 1000).toFixed(1)}k`
                : stats.totalRevenue.toFixed(0)}€
            </p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Ingresos totales</p>
            {stats.thisMonthRevenue > 0 && (
              <p className="mt-1 text-[10px] text-primary/70">+{stats.thisMonthRevenue.toFixed(0)}€ este mes</p>
            )}
          </div>
        </Link>

        <Link href="/admin/clients" className="relative overflow-hidden rounded-2xl border border-blue-500/15 bg-blue-500/[0.05] p-4 transition-all hover:border-blue-500/30 hover:bg-blue-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/25 bg-blue-500/10">
              <Users className="h-4 w-4 text-blue-500" />
            </div>
            <p className="text-2xl font-black text-foreground">{stats.totalClients}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Clientes</p>
          </div>
        </Link>

        <Link href="/admin/vehicles" className="relative overflow-hidden rounded-2xl border border-purple-500/15 bg-purple-500/[0.05] p-4 transition-all hover:border-purple-500/30 hover:bg-purple-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-purple-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/25 bg-purple-500/10">
              <Car className="h-4 w-4 text-purple-500" />
            </div>
            <p className="text-2xl font-black text-foreground">{stats.totalVehicles}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Vehículos</p>
          </div>
        </Link>

        <Link href={`/admin/appointments?date=${format(new Date(), "yyyy-MM-dd")}`} className="relative overflow-hidden rounded-2xl border border-amber-500/15 bg-amber-500/[0.05] p-4 transition-all hover:border-amber-500/30 hover:bg-amber-500/10">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl" />
          <div className="relative">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10">
              <CalendarCheck className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-2xl font-black text-foreground">{stats.todayAppointments}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Citas hoy</p>
          </div>
        </Link>
      </div>

      {/* ── Ingresos por mes (full width) ─────────────────────────────────── */}
      <div className="mb-4 rounded-2xl border border-border bg-card p-5">
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Ingresos por mes</p>
        <RevenueChart data={monthlyRevenue} />
      </div>

      {/* ── Citas por semana + Servicios más solicitados ───────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Citas por semana</p>
          <WeeklyChart data={weeklyAppts} />
        </div>

        {topServices.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-5">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Servicios más solicitados</p>
            <ServicesChart data={topServices} />
          </div>
        )}
      </div>

    </div>
  )
}
