import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getVehicleHistory } from "@/server/queries/admin.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import {
  ArrowLeft, Car, User, Phone, Mail,
  Gauge, Fuel, Calendar, FileText,
} from "lucide-react"
import type { AppointmentStatus } from "@/types"

export const metadata: Metadata = { title: "Historial del vehículo" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina",
  DIESEL:   "Diésel",
  ELECTRIC: "Eléctrico",
  HYBRID:   "Híbrido",
}

export default async function VehicleHistoryPage({
  params,
}: {
  params: Promise<{ vehicleId: string }>
}) {
  const { vehicleId } = await params
  const vehicle = await getVehicleHistory(vehicleId)
  if (!vehicle) notFound()

  const completed  = vehicle.appointments.filter((a) => a.status === "COMPLETED")
  const totalSpent = completed.reduce((sum, a) => sum + a.service.price, 0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      {/* Back */}
      <Link href="/admin"
        className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-teal transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Volver al panel
      </Link>

      {/* Vehicle card */}
      <div className="mb-5 rounded-2xl border border-white/8 bg-surface p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10">
            <Car className="h-6 w-6 text-teal" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {vehicle.brand} {vehicle.model}
            </h1>
            <p className="font-mono text-sm text-teal">{vehicle.licensePlate}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div className="rounded-xl border border-white/8 bg-surface-2 p-3">
            <p className="text-xs text-muted-foreground">Año</p>
            <p className="font-semibold text-foreground">{vehicle.year}</p>
          </div>
          <div className="rounded-xl border border-white/8 bg-surface-2 p-3">
            <p className="text-xs text-muted-foreground">Combustible</p>
            <p className="font-semibold text-foreground">{FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}</p>
          </div>
          {vehicle.mileage && (
            <div className="rounded-xl border border-white/8 bg-surface-2 p-3">
              <p className="text-xs text-muted-foreground">Kilometraje</p>
              <p className="font-semibold text-foreground">{vehicle.mileage.toLocaleString("es-ES")} km</p>
            </div>
          )}
          <div className="rounded-xl border border-white/8 bg-surface-2 p-3">
            <p className="text-xs text-muted-foreground">Servicios realizados</p>
            <p className="font-semibold text-foreground">{completed.length}</p>
          </div>
        </div>
      </div>

      {/* Owner card */}
      <div className="mb-5 rounded-2xl border border-white/8 bg-surface p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Propietario
        </h2>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-foreground">
            <User className="h-4 w-4 text-teal" /> {vehicle.user.name}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Mail className="h-4 w-4" /> {vehicle.user.email}
          </span>
          {vehicle.user.phone && (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Phone className="h-4 w-4" /> {vehicle.user.phone}
            </span>
          )}
        </div>
        {totalSpent > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Total facturado en este vehículo:{" "}
            <span className="font-bold text-teal">{totalSpent.toFixed(2)} €</span>
          </p>
        )}
      </div>

      {/* Appointment history */}
      <div>
        <h2 className="mb-3 font-semibold text-foreground">
          Historial de intervenciones ({vehicle.appointments.length})
        </h2>

        {vehicle.appointments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-sm text-muted-foreground">
            Este vehículo no tiene intervenciones registradas
          </div>
        ) : (
          <div className="space-y-3">
            {vehicle.appointments.map((appt) => (
              <div key={appt.id}
                className="rounded-2xl border border-white/8 bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{appt.service.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {appt.service.category.name} · {appt.service.durationMin} min
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={appt.status as AppointmentStatus} />
                    <span className="font-bold text-foreground">{appt.service.price.toFixed(2)} €</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(appt.scheduledAt), "dd 'de' MMMM yyyy 'a las' HH:mm'h'", { locale: es })}
                  </span>
                </div>

                {appt.adminNotes && (
                  <div className="mt-3 flex items-start gap-1.5 rounded-xl border border-white/8 bg-surface-2 p-3 text-xs text-muted-foreground">
                    <FileText className="mt-0.5 h-3 w-3 shrink-0 text-teal" />
                    <span>{appt.adminNotes}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
