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
    <div className="mx-auto max-w-6xl px-6 pt-14 pb-8 md:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Mis vehículos</h1>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Garaje</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-20">
        {/* Vehicle list */}
        <div className="lg:sticky lg:top-8 lg:max-h-[70vh] lg:overflow-y-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Registrados ({vehicles.length})
          </p>
          {vehicles.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-12 text-center">
              <Car className="mb-3 h-10 w-10 text-muted-foreground/20" />
              <p className="font-semibold text-foreground">Sin vehículos aún</p>
              <p className="mt-1 text-sm text-muted-foreground">Añade tu primer coche para poder reservar citas</p>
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
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Añadir vehículo
          </p>
          <div className="rounded-2xl border border-border bg-card p-5">
            <VehicleForm />
          </div>
        </div>
      </div>
    </div>
  )
}
