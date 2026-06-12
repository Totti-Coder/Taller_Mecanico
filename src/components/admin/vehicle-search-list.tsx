"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, Car, User, Calendar, X } from "lucide-react"

type Vehicle = {
  id:           string
  brand:        string
  model:        string
  year:         number
  licensePlate: string
  fuelType:     string
  user:         { name: string; email: string }
  _count:       { appointments: number }
}

export function VehicleSearchList({ vehicles }: { vehicles: Vehicle[] }) {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return vehicles
    return vehicles.filter(v =>
      v.brand.toLowerCase().includes(q)        ||
      v.model.toLowerCase().includes(q)        ||
      v.licensePlate.toLowerCase().includes(q) ||
      v.user.name.toLowerCase().includes(q)    ||
      v.user.email.toLowerCase().includes(q)
    )
  }, [query, vehicles])

  return (
    <>
      {/* Search bar */}
      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar por matrícula, marca, modelo o propietario..."
          autoFocus
          className="h-10 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/40 focus:outline-none transition-colors"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Count */}
      <p className="mb-4 text-xs text-muted-foreground/50">
        {filtered.length === 0
          ? "Sin resultados"
          : `${filtered.length} vehículo${filtered.length !== 1 ? "s" : ""}${query ? ` para "${query}"` : ""}`}
      </p>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted-foreground/50">
            {query ? `Sin coincidencias para "${query}"` : "No hay vehículos registrados"}
          </p>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(vehicle => (
            <Link
              key={vehicle.id}
              href={`/admin/vehicle/${vehicle.id}`}
              className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
                    <Car className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-foreground">{vehicle.brand} {vehicle.model}</p>
                    <p className="font-mono text-[11px] font-semibold text-primary/70">{vehicle.licensePlate}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground/60">
                  {vehicle.year}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground/60">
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
    </>
  )
}
