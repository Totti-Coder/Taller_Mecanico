"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Search, X, Car, CalendarX } from "lucide-react"
import { StatusSelect } from "@/components/admin/status-select"
import type { AppointmentStatus } from "@/types"

type Appt = {
  id:          string
  scheduledAt: Date | string
  status:      string
  service:     { name: string; price: number; durationMin: number; category: { name: string } }
  client:      { id: string; name: string; email: string; phone: string | null }
  vehicle:     { id: string; licensePlate: string }
  vehicleId:   string
}

const STATUS_OPTIONS: { value: AppointmentStatus | ""; label: string }[] = [
  { value: "",            label: "Todos los estados" },
  { value: "PENDING",     label: "Pendiente"  },
  { value: "CONFIRMED",   label: "Confirmada" },
  { value: "IN_PROGRESS", label: "En proceso" },
  { value: "COMPLETED",   label: "Completada" },
  { value: "CANCELLED",   label: "Cancelada"  },
]

const STATUS_DOT: Record<AppointmentStatus, string> = {
  PENDING:     "bg-yellow-400",
  CONFIRMED:   "bg-primary",
  IN_PROGRESS: "bg-blue-400",
  COMPLETED:   "bg-green-500",
  CANCELLED:   "bg-red-400",
}

export function AppointmentList({
  appointments,
  initialStatus = "",
}: {
  appointments: Appt[]
  initialStatus?: string
}) {
  const [dateFilter,   setDateFilter]   = useState("")
  const [plateFilter,  setPlateFilter]  = useState("")
  const [statusFilter, setStatusFilter] = useState(initialStatus)

  const hasFilters = dateFilter || plateFilter || statusFilter

  const filtered = useMemo(() => {
    return appointments.filter(appt => {
      if (statusFilter && appt.status !== statusFilter) return false

      if (plateFilter) {
        const q = plateFilter.trim().toUpperCase()
        if (!appt.vehicle.licensePlate.toUpperCase().includes(q)) return false
      }

      if (dateFilter) {
        const [y, m, d] = dateFilter.split("-").map(Number)
        const apptDate  = new Date(appt.scheduledAt)
        if (
          apptDate.getFullYear()  !== y ||
          apptDate.getMonth() + 1 !== m ||
          apptDate.getDate()      !== d
        ) return false
      }

      return true
    })
  }, [appointments, dateFilter, plateFilter, statusFilter])

  const clearFilters = () => {
    setDateFilter("")
    setPlateFilter("")
    setStatusFilter("")
  }

  return (
    <>
      {/* Filters bar */}
      <div className="mb-6 flex flex-wrap gap-2">
        {/* Date */}
        <input
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-muted/40 px-3 text-sm text-foreground focus:border-primary/40 focus:outline-none [color-scheme:light] transition-colors"
        />

        {/* Plate */}
        <div className="relative flex-1 min-w-40">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/50" />
          <input
            type="text"
            value={plateFilter}
            onChange={e => setPlateFilter(e.target.value)}
            placeholder="Matrícula..."
            className="h-9 w-full rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-sm uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground/50 focus:border-primary/40 focus:outline-none transition-colors"
          />
          {plateFilter && (
            <button onClick={() => setPlateFilter("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-muted-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Status */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-primary/40 focus:outline-none transition-colors"
        >
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Clear */}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Limpiar
          </button>
        )}
      </div>

      {/* Count */}
      <p className="mb-3 text-xs text-muted-foreground/50">
        {filtered.length === 0 ? "Sin resultados" : `${filtered.length} cita${filtered.length !== 1 ? "s" : ""}`}
      </p>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <CalendarX className="mb-3 h-8 w-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground/50">
            {hasFilters ? "Sin coincidencias con los filtros aplicados" : "No hay citas registradas"}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Fecha</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Cliente</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Servicio</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Matrícula</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filtered.map(appt => (
                <tr key={appt.id} className="transition-colors hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs text-foreground">
                    {format(new Date(appt.scheduledAt), "dd/MM/yy HH:mm")}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{appt.client.name}</td>
                  <td className="px-4 py-3">
                    <p className="text-foreground/80">{appt.service.name}</p>
                    <p className="text-[11px] text-muted-foreground/60">{appt.service.category.name} · {appt.service.price.toFixed(2)}€</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">{appt.vehicle.licensePlate}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[appt.status as AppointmentStatus] ?? "bg-muted-foreground/30"}`} />
                      <StatusSelect appointmentId={appt.id} currentStatus={appt.status as AppointmentStatus} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/vehicle/${appt.vehicleId}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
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
    </>
  )
}
