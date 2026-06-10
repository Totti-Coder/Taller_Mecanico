import type { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getVehiclesByUser } from "@/server/queries/vehicle.queries"
import { BookingStepper } from "@/components/booking/booking-stepper"
import { redirect } from "next/navigation"
import { Car, Plus, ArrowRight } from "lucide-react"

export const metadata: Metadata = { title: "Reservar cita" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

export default async function BookVehiclePage() {
  const session  = await auth()
  const vehicles = await getVehiclesByUser(session!.user.id)

  if (vehicles.length === 0) redirect("/vehicles")

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <BookingStepper current={1} />

      <div className="mb-6">
        <h1 className="mb-1 text-xl font-bold text-white">¿Con qué vehículo vienes?</h1>
        <p className="text-sm text-white/40">Selecciona el coche para el que quieres reservar la cita.</p>
      </div>

      <div className="space-y-2">
        {vehicles.map((v) => (
          <Link key={v.id} href={`/book/services?vehicleId=${v.id}`}
            className="group flex items-center justify-between rounded-2xl border border-white/[0.07] bg-card p-4 transition-all hover:border-primary/30 hover:bg-primary/[0.04] active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                <Car className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-white group-hover:text-white">
                  {v.brand} {v.model} <span className="text-white/30">({v.year})</span>
                </p>
                <p className="text-sm text-white/40">{v.licensePlate} · {FUEL_LABELS[v.fuelType]}</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-white/20 transition-colors group-hover:text-primary" />
          </Link>
        ))}
      </div>

      <div className="mt-4">
        <Link href="/vehicles"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/40 transition-colors hover:border-white/15 hover:text-white"
        >
          <Plus className="h-4 w-4" />
          Añadir nuevo vehículo
        </Link>
      </div>
    </div>
  )
}
