"use client"

import { useState } from "react"
import { cancelAppointmentAction } from "@/server/actions/appointment.actions"
import { X, AlertTriangle } from "lucide-react"

export function CancelAppointmentButton({ appointmentId }: { appointmentId: string }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending]       = useState(false)

  async function handleCancel() {
    setPending(true)
    const fd = new FormData()
    fd.append("appointmentId", appointmentId)
    await cancelAppointmentAction(fd)
    setPending(false)
  }

  if (confirming) {
    return (
      <div className="flex w-full flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-red-500">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          ¿Confirmas la cancelación?
        </div>
        <p className="text-xs text-muted-foreground/60">Esta acción no se puede deshacer.</p>
        <div className="flex gap-2">
          <button
            onClick={handleCancel}
            disabled={pending}
            className="flex-1 rounded-lg bg-red-500/15 py-2 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/25 disabled:opacity-50"
          >
            {pending ? "Cancelando..." : "Sí, cancelar"}
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="flex-1 rounded-lg border border-border py-2 text-sm font-semibold text-muted-foreground transition-colors hover:border-border hover:text-foreground"
          >
            Volver
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] py-2.5 text-sm font-medium text-red-400 transition-colors hover:border-red-500/30 hover:bg-red-500/10"
    >
      <X className="h-4 w-4" />
      Cancelar cita
    </button>
  )
}
