"use client"

import { useState, useActionState } from "react"
import { createAppointmentAction } from "@/server/actions/appointment.actions"
import { DatetimePicker } from "./datetime-picker"
import type { Vehicle, Service } from "@/types"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Car, Wrench, Clock, Loader2, CalendarCheck } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

type Props = {
  vehicle: Vehicle
  service: Service & { category: { name: string } }
  bookedSlots: string[]
}

export function ConfirmForm({ vehicle, service, bookedSlots }: Props) {
  const [selectedDatetime, setSelectedDatetime] = useState<string | null>(null)
  const [state, formAction, isPending] = useActionState(createAppointmentAction, undefined)

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-white">Elige fecha y hora</h1>
      <p className="mb-6 text-sm text-white/40">Selecciona un hueco disponible para tu cita.</p>

      {/* Summary card */}
      <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-white/80">
            <Car className="h-4 w-4 text-primary" />
            <span><strong className="text-white">{vehicle.brand} {vehicle.model}</strong> · {vehicle.licensePlate}</span>
          </div>
          <div className="flex items-center gap-2 text-white/80">
            <Wrench className="h-4 w-4 text-primary" />
            <span><strong className="text-white">{service.name}</strong> — {service.price.toFixed(2)} €</span>
          </div>
          <div className="flex items-center gap-2 text-white/50">
            <Clock className="h-4 w-4 text-primary/60" />
            <span>Duración estimada: {service.durationMin} min</span>
          </div>
        </div>
      </div>

      {/* Date/time picker */}
      <div className="mb-6 rounded-xl border border-white/[0.07] bg-card p-4">
        <DatetimePicker
          bookedSlots={bookedSlots}
          selected={selectedDatetime}
          onSelect={setSelectedDatetime}
        />
      </div>

      {/* Confirm form */}
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="vehicleId" value={vehicle.id} />
        <input type="hidden" name="serviceId" value={service.id} />
        <input type="hidden" name="scheduledAt" value={selectedDatetime ?? ""} />

        <div className="space-y-1.5">
          <Label htmlFor="clientNotes" className="text-xs font-semibold uppercase tracking-wide text-white/40">
            Notas adicionales <span className="normal-case text-white/20">(opcional)</span>
          </Label>
          <Textarea
            id="clientNotes"
            name="clientNotes"
            placeholder="Describe cualquier detalle relevante sobre el problema o el vehículo..."
            rows={3}
            maxLength={500}
            className="border-white/[0.08] bg-card text-white placeholder:text-white/20 focus-visible:border-primary/40 focus-visible:ring-primary/10"
          />
        </div>

        {state && !state.ok && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {state.error}
          </div>
        )}

        {selectedDatetime && (
          <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.07] p-3 text-sm text-white/80">
            <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
            <strong>
              {format(new Date(selectedDatetime), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
            </strong>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending || !selectedDatetime}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-white transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Reservando...</>
          ) : (
            "Confirmar cita"
          )}
        </button>
      </form>
    </div>
  )
}
