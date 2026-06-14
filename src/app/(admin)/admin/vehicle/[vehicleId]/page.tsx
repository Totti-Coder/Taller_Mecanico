import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getVehicleHistory } from "@/server/queries/admin.queries"
import { audit } from "@/lib/audit"
import { StatusBadge } from "@/components/shared/status-badge"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ArrowLeft, Car, User, Phone, Mail, Calendar, FileText, Euro } from "lucide-react"
import type { AppointmentStatus } from "@/types"
import { headers } from "next/headers"

export const metadata: Metadata = { title: "Historial del vehiculo - Vilcon" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diesel", ELECTRIC: "Electrico", HYBRID: "Hibrido",
}

export default async function VehicleHistoryPage({
  params,
}: {
  params: Promise<{ vehicleId: string }>
}) {
  // Explicit server-side ACL (defence-in-depth beyond middleware)
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    const h = await headers()
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
    await audit({
      action:    "ACCESS_DENIED",
      userId:    session?.user?.id ?? null,
      ipAddress: ip,
      resource:  `vehicle_history:${(await params).vehicleId}`,
      success:   false,
      detail:    { reason: "insufficient_role", required: "ADMIN" },
    })
    redirect("/")
  }

  const { vehicleId } = await params
  const vehicle = await getVehicleHistory(vehicleId)
  if (!vehicle) notFound()

  const completed  = vehicle.appointments.filter(a => a.status === "COMPLETED")
  const pending    = vehicle.appointments.filter(a => a.status !== "COMPLETED" && a.status !== "CANCELLED")
  const totalSpent = completed.reduce((sum, a) => sum + a.service.price, 0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">

      <Link href="/admin" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        Panel de control
      </Link>

      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50">
          <Car className="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            {vehicle.brand} {vehicle.model}
          </h1>
          <p className="font-mono text-sm font-semibold text-muted-foreground">{vehicle.licensePlate}</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-4 gap-2">
        {[
          { value: vehicle.year, label: "Anyo" },
          { value: FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType, label: "Combustible" },
          { value: completed.length, label: "Visitas" },
          { value: totalSpent.toFixed(0) + " EUR", label: "Facturado" },
        ].map(({ value, label }) => (
          <div key={label} className="rounded-xl border border-border bg-muted/30 p-4 text-center">
            <p className="text-lg font-black text-foreground leading-tight">{value}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 rounded-xl border border-border bg-muted/30 px-5 py-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Propietario</p>
        <div className="flex flex-wrap gap-5 text-sm">
          <span className="flex items-center gap-2 text-foreground">
            <User className="h-3.5 w-3.5 text-muted-foreground" />{vehicle.user.name}
          </span>
          <span className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-3.5 w-3.5" />{vehicle.user.email}
          </span>
          {vehicle.user.phone && (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Phone className="h-3.5 w-3.5" />{vehicle.user.phone}
            </span>
          )}
        </div>
      </div>

      {pending.length > 0 && (
        <section className="mb-8">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Citas activas</p>
          <div className="space-y-2">
            {pending.map(appt => (
              <div key={appt.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3">
                <div>
                  <p className="font-semibold text-foreground">{appt.service.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(appt.scheduledAt), "d MMM yyyy HH:mm", { locale: es })}
                  </p>
                </div>
                <StatusBadge status={appt.status as AppointmentStatus} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Historial de intervenciones &mdash; {vehicle.appointments.length} registros
        </p>

        {vehicle.appointments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground/60">
            Sin intervenciones registradas
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[1.1rem] top-4 bottom-4 w-px bg-border" />
            <div className="space-y-3">
              {vehicle.appointments.map(appt => {
                const isCancelled = appt.status === "CANCELLED"
                const isDone      = appt.status === "COMPLETED"
                return (
                  <div key={appt.id} className="relative flex gap-4">
                    <div className={`relative z-10 mt-4 flex h-[1.375rem] w-[1.375rem] shrink-0 items-center justify-center rounded-full border ${isDone ? "border-green-500/40 bg-green-500/10" : isCancelled ? "border-border bg-muted/20" : "border-border/40 bg-muted/40"}`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${isDone ? "bg-green-500" : isCancelled ? "bg-muted-foreground/30" : "bg-foreground/40"}`} />
                    </div>

                    <div className={`flex-1 rounded-xl border p-4 transition-colors ${isCancelled ? "border-border/40 bg-muted/10 opacity-50" : "border-border bg-card hover:bg-muted/20"}`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className={`font-semibold ${isCancelled ? "text-foreground/50" : "text-foreground"}`}>
                            {appt.service.name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {appt.service.category.name} &middot; {appt.service.durationMin} min
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <StatusBadge status={appt.status as AppointmentStatus} />
                          {!isCancelled && (
                            <span className="flex items-center gap-1 text-sm font-bold text-foreground">
                              <Euro className="h-3 w-3 text-muted-foreground" />
                              {appt.service.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(appt.scheduledAt), "d 'de' MMMM yyyy 'a las' HH:mm", { locale: es })}
                      </div>

                      {appt.adminNotes && (
                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-xs text-muted-foreground">
                          <FileText className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground/60" />
                          <span className="leading-relaxed">{appt.adminNotes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
