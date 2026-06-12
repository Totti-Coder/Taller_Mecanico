"use client"

import { useEffect, useState, useTransition } from "react"
import { updateAppointmentStatusAction } from "@/server/actions/appointment.actions"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { STATUS_CONFIG } from "@/components/shared/status-badge"
import type { AppointmentStatus } from "@/types"
import { Loader2 } from "lucide-react"

type Props = {
  appointmentId: string
  currentStatus: AppointmentStatus
}

const STATUS_OPTIONS: AppointmentStatus[] = [
  "PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED",
]

export function StatusSelect({ appointmentId, currentStatus }: Props) {
  const [isPending, startTransition] = useTransition()
  const [value, setValue] = useState<AppointmentStatus>(currentStatus)

  useEffect(() => { setValue(currentStatus) }, [currentStatus])

  const handleChange = (newValue: string | null) => {
    if (!newValue) return
    setValue(newValue as AppointmentStatus)
    const fd = new FormData()
    fd.set("appointmentId", appointmentId)
    fd.set("status", newValue)
    startTransition(async () => { await updateAppointmentStatusAction(fd) })
  }

  return (
    <div className="flex items-center gap-1.5">
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
      <Select value={value} onValueChange={handleChange} disabled={isPending}>
        <SelectTrigger className="h-7 w-36 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s} value={s} className="text-xs">
              {STATUS_CONFIG[s].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
