import { format } from "date-fns"
import { es } from "date-fns/locale"
import { StatusBadge } from "@/components/shared/status-badge"
import { Calendar, Euro, FileText } from "lucide-react"
import type { AppointmentStatus } from "@/types"

type Appt = {
  id: string
  scheduledAt: Date | string
  adminNotes?: string | null
  service: {
    name: string
    price: number
    durationMin: number
    category: { name: string }
  }
  vehicle: { licensePlate: string }
  status: string
}

export function HistoryList({ appointments }: { appointments: Appt[] }) {
  return (
    <div className="relative">
      <div className="absolute left-[1.1rem] top-4 bottom-4 w-px bg-border" />
      <div className="space-y-3">
        {appointments.map((appt) => {
          const isCancelled = appt.status === "CANCELLED"
          const isDone      = appt.status === "COMPLETED"
          return (
            <div key={appt.id} className="relative flex gap-4">
              <div className={`relative z-10 mt-4 flex h-[1.375rem] w-[1.375rem] shrink-0 items-center justify-center rounded-full border ${isDone ? "border-green-500/40 bg-green-500/10" : isCancelled ? "border-border bg-muted/20" : "border-border bg-muted"}`}>
                <div className={`h-1.5 w-1.5 rounded-full ${isDone ? "bg-green-500" : isCancelled ? "bg-muted-foreground/20" : "bg-muted-foreground/60"}`} />
              </div>

              <div className={`flex-1 rounded-xl border p-4 transition-colors ${isCancelled ? "border-border/50 bg-muted/10 opacity-50" : "border-border bg-card hover:bg-muted/30"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className={`font-semibold ${isCancelled ? "text-muted-foreground" : "text-foreground"}`}>
                      {appt.service.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground/60">
                      {appt.service.category.name} &middot; {appt.service.durationMin} min
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={appt.status as AppointmentStatus} />
                    {!isCancelled && (
                      <span className="flex items-center gap-1 text-sm font-bold text-foreground">
                        <Euro className="h-3 w-3 text-muted-foreground/60" />
                        {appt.service.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground/60">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(appt.scheduledAt), "d 'de' MMMM yyyy 'a las' HH:mm", { locale: es })}
                </div>

                {appt.adminNotes && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
                    <FileText className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground/50" />
                    <span className="leading-relaxed">{appt.adminNotes}</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
