import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getAdminClient } from "@/server/queries/admin.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ArrowLeft, Mail, Phone, Car, Calendar, Euro } from "lucide-react"
import type { AppointmentStatus } from "@/types"

export const metadata: Metadata = { title: "Cliente — Vilcon" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diesel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

export default async function AdminClientPage({
  params,
}: {
  params: Promise<{ clientId: string }>
}) {
  const { clientId } = await params
  const client = await getAdminClient(clientId)
  if (!client) notFound()

  const completed  = client.appointments.filter(a => a.status === "COMPLETED")
  const totalSpent = completed.reduce((sum, a) => sum + a.service.price, 0)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">

      <Link href="/admin/clients" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        Clientes
      </Link>

      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-xl font-black text-muted-foreground">
          {client.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">{client.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{client.email}</span>
            {client.phone && <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{client.phone}</span>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-3 gap-2">
        {[
          { value: client._count?.vehicles  ?? client.vehicles.length,     label: "Vehículos"  },
          { value: client.appointments.length,                              label: "Citas"      },
          { value: totalSpent.toFixed(0) + " €",                           label: "Facturado"  },
        ].map(({ value, label }) => (
          <div key={label} className="rounded-xl border border-border bg-muted/30 p-4 text-center">
            <p className="text-xl font-black text-foreground">{value}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Vehicles */}
      {client.vehicles.length > 0 && (
        <section className="mb-8">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Vehículos</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {client.vehicles.map(v => (
              <Link
                key={v.id}
                href={`/admin/vehicle/${v.id}`}
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 transition-all hover:border-primary/30 hover:bg-primary/[0.04]"
              >
                <div className="flex items-center gap-3">
                  <Car className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="font-semibold text-foreground">{v.brand} {v.model}</p>
                    <p className="text-xs text-muted-foreground">{v.year} · {FUEL_LABELS[v.fuelType] ?? v.fuelType}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs font-bold text-foreground/60">{v.licensePlate}</p>
                  <p className="text-[10px] text-muted-foreground">{v._count.appointments} cita{v._count.appointments !== 1 ? "s" : ""}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Appointment history */}
      <section>
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Historial — {client.appointments.length} registros
        </p>

        {client.appointments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground/60">
            Sin citas registradas
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Fecha</th>
                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Servicio</th>
                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Matrícula</th>
                  <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Importe</th>
                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {client.appointments.map(appt => (
                  <tr key={appt.id} className="transition-colors hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs text-foreground/60">
                      {format(new Date(appt.scheduledAt), "dd/MM/yy HH:mm")}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">{appt.service.name}</p>
                      <p className="text-[11px] text-muted-foreground">{appt.service.category.name}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground/60">{appt.vehicle.licensePlate}</td>
                    <td className="px-4 py-3 text-right">
                      {appt.status !== "CANCELLED" ? (
                        <span className="flex items-center justify-end gap-1 font-semibold text-foreground">
                          <Euro className="h-3 w-3 text-muted-foreground" />
                          {appt.service.price.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/50">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={appt.status as AppointmentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
