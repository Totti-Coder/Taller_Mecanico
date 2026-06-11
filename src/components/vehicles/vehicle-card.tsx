"use client"

import { useTransition } from "react"
import Link from "next/link"
import { deleteVehicleAction } from "@/server/actions/vehicle.actions"
import type { VehicleWithCount } from "@/types"
import { Car, Trash2, Loader2, Gauge, ChevronRight } from "lucide-react"

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

export function VehicleCard({ vehicle }: { vehicle: VehicleWithCount }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!confirm(`¿Eliminar ${vehicle.brand} ${vehicle.model} (${vehicle.licensePlate})?`)) return
    startTransition(async () => { await deleteVehicleAction(vehicle.id) })
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-card transition-colors hover:border-white/[0.12]">
      <Link href={`/vehicles/${vehicle.id}`} className="block p-4">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <Car className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-bold leading-tight text-white">{vehicle.brand} {vehicle.model}</p>
            <p className="font-mono text-sm text-primary">{vehicle.licensePlate}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/[0.08] px-2.5 py-0.5 text-xs font-semibold text-white/40">
            {vehicle.year}
          </span>
          <ChevronRight className="h-4 w-4 text-white/20" />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/30">
        <span>{FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}</span>
        {vehicle.mileage != null && (
          <span className="flex items-center gap-1">
            <Gauge className="h-3 w-3" />
            {vehicle.mileage.toLocaleString("es-ES")} km
          </span>
        )}
        <span>{vehicle._count.appointments} cita{vehicle._count.appointments !== 1 ? "s" : ""} en taller</span>
      </div>
      </Link>

      <div className="px-4 pb-4">
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] py-1.5 text-xs font-semibold text-white/30 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
      >
        {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        {isPending ? "Eliminando..." : "Eliminar vehículo"}
      </button>
      </div>
    </div>
  )
}
