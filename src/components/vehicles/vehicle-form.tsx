"use client"

import { useActionState, useState } from "react"
import { createVehicleAction } from "@/server/actions/vehicle.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { AlertCircle, Loader2 } from "lucide-react"

const FUEL_TYPES = [
  { value: "GASOLINE", label: "Gasolina" },
  { value: "DIESEL",   label: "Diésel"   },
  { value: "ELECTRIC", label: "Eléctrico" },
  { value: "HYBRID",   label: "Híbrido"  },
]

const inputCls =
  "h-10 border-border bg-muted/40 text-foreground placeholder:text-muted-foreground/30 focus-visible:border-primary/40 focus-visible:ring-primary/10"

export function VehicleForm({ onSuccess }: { onSuccess?: () => void }) {
  const [state, formAction, isPending] = useActionState(createVehicleAction, undefined)
  const [fuelType, setFuelType] = useState("GASOLINE")
  const handleFuelChange = (v: string | null) => { if (v) setFuelType(v) }

  if (state?.ok && onSuccess) onSuccess()

  const fieldError = (field: string) =>
    state && !state.ok ? state.fieldErrors?.[field]?.[0] : undefined

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.ok && !state.fieldErrors && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">Marca</Label>
          <Input id="brand" name="brand" required placeholder="Seat" className={inputCls} />
          {fieldError("brand") && <p className="text-xs text-red-600">{fieldError("brand")}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">Modelo</Label>
          <Input id="model" name="model" required placeholder="Ibiza" className={inputCls} />
          {fieldError("model") && <p className="text-xs text-red-600">{fieldError("model")}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">Año</Label>
          <Input id="year" name="year" type="number" required placeholder="2019"
            min="1980" max={new Date().getFullYear() + 1} className={inputCls} />
          {fieldError("year") && <p className="text-xs text-red-600">{fieldError("year")}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">Matrícula</Label>
          <Input id="licensePlate" name="licensePlate" required placeholder="1234ABC"
            className={`${inputCls} uppercase`} />
          {fieldError("licensePlate") && <p className="text-xs text-red-600">{fieldError("licensePlate")}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">Combustible</Label>
          <Select name="fuelType" value={fuelType} onValueChange={handleFuelChange}>
            <SelectTrigger className="h-10 w-full border-border bg-muted/40 text-foreground focus-visible:border-primary/40 focus-visible:ring-primary/10">
              <SelectValue>{FUEL_TYPES.find(f => f.value === fuelType)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {FUEL_TYPES.map((f) => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">
            Km <span className="normal-case text-muted-foreground/40">(opcional)</span>
          </Label>
          <Input id="mileage" name="mileage" type="number" placeholder="45000" min="0" className={inputCls} />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:opacity-50"
      >
        {isPending ? (
          <><Loader2 className="h-4 w-4 animate-spin" />Añadiendo...</>
        ) : (
          "Añadir vehículo"
        )}
      </button>
    </form>
  )
}
