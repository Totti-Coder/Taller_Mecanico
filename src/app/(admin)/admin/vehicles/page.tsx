import type { Metadata } from "next"
import { getAdminVehicles } from "@/server/queries/admin.queries"
import { VehicleSearchList } from "@/components/admin/vehicle-search-list"

export const metadata: Metadata = { title: "Vehiculos — Vilcon" }

export default async function AdminVehiclesPage() {
  const vehicles = await getAdminVehicles()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Historial</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Vehículos</h1>
      </div>

      <VehicleSearchList vehicles={vehicles} />
    </div>
  )
}
