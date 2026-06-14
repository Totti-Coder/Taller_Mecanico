"use client"

import { useState, useActionState } from "react"
import { createAppointmentAction } from "@/server/actions/appointment.actions"
import { DatetimePicker } from "./datetime-picker"
import type { Vehicle, Service } from "@/types"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, CalendarCheck } from "lucide-react"
import { format, startOfDay } from "date-fns"
import { es } from "date-fns/locale"
import { PromptInput, PromptInputTextarea } from "@/components/ui/prompt-input"

type Props = {
  vehicle: Vehicle
  service: Service & { category: { name: string } }
  bookedSlots: string[]
}

export function ConfirmForm({ vehicle, service, bookedSlots }: Props) {
  const [selectedDatetime, setSelectedDatetime] = useState<string | null>(null)
  const [selectedDay, setSelectedDay]           = useState<Date | null>(null)
  const [notes, setNotes]                       = useState("")
  const [state, formAction, isPending]          = useActionState(createAppointmentAction, undefined)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-foreground">Elige fecha y hora</h2>
          <p className="mt-1 text-sm text-muted-foreground">Selecciona un hueco disponible para tu cita.</p>
        </div>

        <DatetimePicker
          bookedSlots={bookedSlots}
          selected={selectedDatetime}
          onSelect={setSelectedDatetime}
          onDayChange={day => {
            setSelectedDay(day)
            if (!day) setSelectedDatetime(null)
          }}
        />

        {(selectedDatetime || selectedDay) && (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-3 text-sm text-foreground/80">
            <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
            <strong>
              {selectedDatetime
                ? format(new Date(selectedDatetime), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })
                : format(selectedDay!, "EEEE d 'de' MMMM", { locale: es })}
            </strong>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="clientNotes" className="text-xl font-bold text-foreground">
              Notas adicionales{" "}
              <span className="text-sm font-normal text-muted-foreground">(opcional)</span>
            </Label>
            <span className="text-xs text-muted-foreground/60">{notes.length}/500</span>
          </div>
          <PromptInput
            value={notes}
            onValueChange={setNotes}
            maxHeight={200}
            className="w-full border-border bg-background"
          >
            <PromptInputTextarea
              id="clientNotes"
              placeholder="Describe cualquier detalle relevante sobre el problema o el vehículo..."
              maxLength={500}
              className="text-foreground placeholder:text-muted-foreground/50 text-sm"
            />
          </PromptInput>
        </div>
      </div>

      <form action={formAction} className="mt-4 space-y-3">
        <input type="hidden" name="vehicleId"   value={vehicle.id} />
        <input type="hidden" name="serviceId"   value={service.id} />
        <input type="hidden" name="scheduledAt" value={selectedDatetime ?? ""} />
        <input type="hidden" name="clientNotes" value={notes} />

        {state && !state.ok && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {state.error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending || !selectedDatetime}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed"
        >
          {isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Reservando...</>
          ) : (
            "Solicitar cita"
          )}
        </button>
      </form>
    </div>
  )
}
