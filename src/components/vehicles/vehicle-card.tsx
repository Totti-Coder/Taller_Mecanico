"use client"

import { useState, useTransition, useRef, useEffect } from "react"
import Link from "next/link"
import { deleteVehicleAction, updateVehicleAction } from "@/server/actions/vehicle.actions"
import type { VehicleWithCount } from "@/types"
import { Car, Trash2, Loader2, Gauge, ChevronRight, Pencil, X, Check, AlertTriangle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

const INPUT_CLS = "w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-white placeholder:text-white/20 focus:border-primary/40 focus:outline-none"
const LABEL_CLS = "mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/30"

export function VehicleCard({ vehicle }: { vehicle: VehicleWithCount }) {
  const [editing, setEditing]        = useState(false)
  const [confirming, setConfirming]  = useState(false)
  const [error, setError]            = useState<string | null>(null)
  const [fuelType, setFuelType]      = useState(vehicle.fuelType)
  const handleFuelChange = (v: string | null) => { if (v) setFuelType(v as typeof vehicle.fuelType) }
  const [isPending, startTransition] = useTransition()
  const cardRef                      = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!editing) return
    function handleClickOutside(e: MouseEvent) {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setEditing(false)
        setError(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [editing])

  const handleDelete = () => {
    startTransition(async () => { await deleteVehicleAction(vehicle.id) })
  }

  const handleEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setError(null)
    startTransition(async () => {
      const res = await updateVehicleAction(vehicle.id, fd)
      if (res.ok) {
        setEditing(false)
      } else {
        setError(res.error ?? "Error al guardar.")
      }
    })
  }

  return (
    <div ref={cardRef} className="rounded-2xl border border-white/[0.07] bg-card transition-colors hover:border-white/[0.12]">
      {/* Header — always visible */}
      <div className="flex items-start justify-between p-4 pb-0">
        <Link href={`/vehicles/${vehicle.id}`} className="flex flex-1 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <Car className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-bold leading-tight text-white">{vehicle.brand} {vehicle.model}</p>
            <p className="font-mono text-sm text-primary">{vehicle.licensePlate}</p>
          </div>
        </Link>
        <div className="flex items-center gap-1.5 pl-2">
          <span className="rounded-full border border-white/[0.08] px-2.5 py-0.5 text-xs font-semibold text-white/40">
            {vehicle.year}
          </span>
          {editing ? (
            <button
              type="button"
              onClick={() => { setEditing(false); setError(null) }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-white/20 hover:text-white/60"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-primary/30 hover:bg-primary/[0.07] hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <Link href={`/vehicles/${vehicle.id}`}>
            <ChevronRight className="h-4 w-4 text-white/20" />
          </Link>
        </div>
      </div>

      {/* Meta row — visible when not editing */}
      {!editing && (
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 px-4 pt-3 text-xs text-white/30">
          <span>{FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}</span>
          {vehicle.mileage != null && (
            <span className="flex items-center gap-1">
              <Gauge className="h-3 w-3" />
              {vehicle.mileage.toLocaleString("es-ES")} km
            </span>
          )}
          <span>{vehicle._count.appointments} cita{vehicle._count.appointments !== 1 ? "s" : ""} en taller</span>
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <form onSubmit={handleEdit} className="px-4 pb-4 pt-3">
          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Marca</label>
              <input name="brand" defaultValue={vehicle.brand} required className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Modelo</label>
              <input name="model" defaultValue={vehicle.model} required className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Año</label>
              <input name="year" type="number" defaultValue={vehicle.year} required min={1980} max={new Date().getFullYear() + 1} className={INPUT_CLS} />
            </div>
            <div>
              <label className={LABEL_CLS}>Combustible</label>
              <Select name="fuelType" value={fuelType} onValueChange={handleFuelChange}>
                <SelectTrigger className="h-auto w-full border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-white focus:ring-primary/10">
                  <SelectValue>{FUEL_LABELS[fuelType] ?? fuelType}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GASOLINE">Gasolina</SelectItem>
                  <SelectItem value="DIESEL">Diésel</SelectItem>
                  <SelectItem value="ELECTRIC">Eléctrico</SelectItem>
                  <SelectItem value="HYBRID">Híbrido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <label className={LABEL_CLS}>Kilómetros <span className="normal-case text-white/20">(opcional)</span></label>
              <input name="mileage" type="number" defaultValue={vehicle.mileage ?? ""} min={0} placeholder="ej. 45000" className={INPUT_CLS} />
            </div>
          </div>

          {/* Plate — read-only */}
          <div className="mb-3 rounded-lg border border-white/[0.05] bg-white/[0.02] px-3 py-2.5 text-xs">
            <div className="mb-1 flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider text-white/30">Matrícula:</span>
              <span className="font-mono font-bold text-white/50">{vehicle.licensePlate}</span>
            </div>
            <p className="text-white/25">
              Para cambiar la matrícula{" "}
              <button
                type="button"
                onClick={() => { setEditing(false); setConfirming(true) }}
                className="text-red-400/70 underline underline-offset-2 transition-colors hover:text-red-400"
              >
                elimina este vehículo
              </button>
              {" "}y crea uno nuevo.
            </p>
          </div>

          {error && (
            <p className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-xs font-bold uppercase tracking-widest text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            {isPending ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>
      )}

      {/* Delete — only when not editing */}
      {!editing && (
        <div className="px-4 pb-4">
          {confirming ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3.5">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                ¿Eliminar este vehículo?
              </div>
              <p className="mb-3 text-xs text-white/30">Esta acción no se puede deshacer.</p>
              <div className="flex gap-2">
                <button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="flex-1 rounded-lg bg-red-500/15 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/25 disabled:opacity-50"
                >
                  {isPending ? <><Loader2 className="inline h-3 w-3 animate-spin" /> Eliminando...</> : "Sí, eliminar"}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  disabled={isPending}
                  className="flex-1 rounded-lg border border-white/[0.08] py-2 text-xs font-semibold text-white/50 transition-colors hover:border-white/20 hover:text-white/80"
                >
                  Volver
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] py-1.5 text-xs font-semibold text-white/30 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar vehículo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
