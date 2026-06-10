import type { Metadata } from "next"
import { auth } from "@/lib/auth"
import { getVehiclesByUser } from "@/server/queries/vehicle.queries"
import { VehicleCard } from "@/components/vehicles/vehicle-card"
import { VehicleForm } from "@/components/vehicles/vehicle-form"
import { Car } from "lucide-react"

export const metadata: Metadata = { title: "Mis vehículos" }

export default async function VehiclesPage() {
  const session  = await auth()
  const vehicles = await getVehiclesByUser(session!.user.id)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Garage</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Mis vehículos</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Vehicle list */}
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/30">
            Registrados ({vehicles.length})
          </p>
          {vehicles.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] py-12 text-center">
              <Car className="mb-3 h-10 w-10 text-white/10" />
              <p className="font-semibold text-white">Sin vehículos aún</p>
              <p className="mt-1 text-sm text-white/40">Añade tu primer coche para poder reservar citas</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>

        {/* Add vehicle form */}
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/30">
            Añadir vehículo
          </p>
          <div className="rounded-2xl border border-white/[0.07] bg-card p-5">
            <VehicleForm />
          </div>
        </div>
      </div>
    </div>
  )
}
