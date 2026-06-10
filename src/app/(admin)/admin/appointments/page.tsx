import type { Metadata } from "next"
import Link from "next/link"
import { getFilteredAppointments, getStatusCounts } from "@/server/queries/admin.queries"
import { StatusSelect } from "@/components/admin/status-select"
import { format } from "date-fns"
import { Car, Search } from "lucide-react"
import type { AppointmentStatus } from "@/types"

export const metadata: Metadata = { title: "Citas — Vilcon" }

const STATUS_OPTIONS: { value: AppointmentStatus | ""; label: string }[] = [
  { value: "",            label: "Todos los estados" },
  { value: "PENDING",     label: "Pendiente"  },
  { value: "CONFIRMED",   label: "Confirmada" },
  { value: "IN_PROGRESS", label: "En proceso" },
  { value: "COMPLETED",   label: "Completada" },
  { value: "CANCELLED",   label: "Cancelada"  },
]

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; dot: string }> = {
  PENDING:     { label: "Pendiente",   dot: "bg-yellow-400" },
  CONFIRMED:   { label: "Confirmada",  dot: "bg-white"      },
  IN_PROGRESS: { label: "En proceso",  dot: "bg-blue-400"   },
  COMPLETED:   { label: "Completada",  dot: "bg-green-400"  },
  CANCELLED:   { label: "Cancelada",   dot: "bg-red-400"    },
}

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; plate?: string; status?: string }>
}) {
  const params = await searchParams
  const filterDate   = params.date   ? new Date(params.date) : undefined
  const filterPlate  = params.plate?.trim().toUpperCase()    || undefined
  const filterStatus = params.status || undefined
  const hasFilters   = !!(filterDate || filterPlate || filterStatus)

  const [appointments, statusCounts] = await Promise.all([
    getFilteredAppointments({ date: filterDate, plate: filterPlate, status: filterStatus }),
    getStatusCounts(),
  ])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Gestion</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Citas</h1>
      </div>

      {/* Status counters */}
      <div className="mb-6 grid grid-cols-5 gap-2">
        {(Object.entries(STATUS_CONFIG) as [AppointmentStatus, (typeof STATUS_CONFIG)[AppointmentStatus]][]).map(
          ([status, cfg]) => (
            <Link
              key={status}
              href={`/admin/appointments?status=${status}`}
              className={`group flex flex-col gap-2 rounded-xl border p-4 transition-all ${filterStatus === status ? "border-white/20 bg-white/[0.08]" : "border-white/6 bg-white/[0.03] hover:border-white/14 hover:bg-white/[0.06]"}`}
            >
              <div className={`h-1.5 w-6 rounded-full ${cfg.dot} opacity-70 transition-opacity group-hover:opacity-100`} />
              <span className="text-2xl font-black text-white">{statusCounts[status] ?? 0}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/40">{cfg.label}</span>
            </Link>
          )
        )}
      </div>

      {/* Filters */}
      <form method="GET" className="mb-6 flex flex-wrap gap-2">
        <input
          type="date" name="date" defaultValue={params.date ?? ""}
          className="h-9 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-white focus:border-primary/40 focus:outline-none"
        />
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/25" />
          <input
            type="text" name="plate" defaultValue={params.plate ?? ""}
            placeholder="Matricula..."
            className="h-9 w-full rounded-lg border border-white/[0.08] bg-white/[0.04] pl-9 pr-3 text-sm text-white uppercase placeholder:text-white/25 focus:border-primary/40 focus:outline-none"
          />
        </div>
        <select
          name="status" defaultValue={params.status ?? ""}
          className="h-9 rounded-lg border border-white/[0.08] bg-card px-3 text-sm text-white focus:border-primary/40 focus:outline-none"
        >
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value} className="bg-[#111] text-white">{opt.label}</option>
          ))}
        </select>
        <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
          Filtrar
        </button>
        {hasFilters && (
          <Link href="/admin/appointments" className="flex h-9 items-center rounded-lg border border-white/8 px-4 text-sm text-white/40 transition-colors hover:text-white">
            Limpiar
          </Link>
        )}
      </form>

      <p className="mb-3 text-xs text-white/25">
        {appointments.length === 0 ? "Sin resultados" : `${appointments.length} cita${appointments.length !== 1 ? "s" : ""}`}
      </p>

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/8 py-16 text-center text-sm text-white/25">
          No se encontraron citas con los filtros aplicados
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/6 bg-white/[0.03]">
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Fecha</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Cliente</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Servicio</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Matricula</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4">
              {appointments.map(appt => (
                <tr key={appt.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-mono text-xs text-white">{format(new Date(appt.scheduledAt), "dd/MM/yy HH:mm")}</td>
                  <td className="px-4 py-3 text-white/60">{appt.client.name}</td>
                  <td className="px-4 py-3 text-white/60">{appt.service.name}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-white">{appt.vehicle.licensePlate}</td>
                  <td className="px-4 py-3">
                    <StatusSelect appointmentId={appt.id} currentStatus={appt.status as AppointmentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/vehicle/${appt.vehicleId}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/8 text-white/30 transition-colors hover:border-white/20 hover:text-white"
                      title="Ver historial"
                    >
                      <Car className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
