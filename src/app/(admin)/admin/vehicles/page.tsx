import type { Metadata } from "next"
import Link from "next/link"
import { getAdminVehicles } from "@/server/queries/admin.queries"
import { Car, Search, User, Calendar } from "lucide-react"

export const metadata: Metadata = { title: "Vehiculos — Vilcon" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diesel", ELECTRIC: "Electrico", HYBRID: "Hibrido",
}

export default async function AdminVehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params   = await searchParams
  const search   = params.q?.trim() || undefined
  const vehicles = await getAdminVehicles(search)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Historial</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Vehiculos</h1>
      </div>

      <form method="GET" className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
          <input
            type="text" name="q" defaultValue={params.q ?? ""}
            placeholder="Buscar por matricula, marca, modelo o propietario..."
            className="h-10 w-full rounded-xl border border-white/8 bg-white/[0.04] pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus:border-primary/40 focus:outline-none"
          />
        </div>
        <button type="submit" className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
          Buscar
        </button>
        {search && (
          <Link href="/admin/vehicles" className="flex h-10 items-center rounded-xl border border-white/8 px-4 text-sm text-white/40 transition-colors hover:text-white">
            Limpiar
          </Link>
        )}
      </form>

      <p className="mb-4 text-xs text-white/25">
        {vehicles.length === 0 ? "Sin resultados" : `${vehicles.length} vehiculo${vehicles.length !== 1 ? "s" : ""}`}
      </p>

      {vehicles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/8 py-16 text-center text-sm text-white/25">
          {search ? "Sin coincidencias" : "No hay vehiculos registrados"}
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map(vehicle => (
            <Link
              key={vehicle.id}
              href={`/admin/vehicle/${vehicle.id}`}
              className="group flex flex-col gap-4 rounded-xl border border-white/6 bg-white/[0.03] p-5 transition-all hover:border-white/12 hover:bg-white/[0.05]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04]">
                    <Car className="h-4 w-4 text-white/50" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-white">{vehicle.brand} {vehicle.model}</p>
                    <p className="font-mono text-[11px] font-semibold text-white/40">{vehicle.licensePlate}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded border border-white/8 px-1.5 py-0.5 font-mono text-[10px] text-white/30">
                  {vehicle.year}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-white/30">
                <span className="flex items-center gap-1.5 truncate">
                  <User className="h-3 w-3 shrink-0" />
                  <span className="truncate">{vehicle.user.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {vehicle._count.appointments} cita{vehicle._count.appointments !== 1 ? "s" : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
