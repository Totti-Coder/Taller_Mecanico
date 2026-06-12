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
      <div className="absolute left-[1.1rem] top-4 bottom-4 w-px bg-white/[0.06]" />
      <div className="space-y-3">
        {appointments.map((appt) => {
          const isCancelled = appt.status === "CANCELLED"
          const isDone      = appt.status === "COMPLETED"
          return (
            <div key={appt.id} className="relative flex gap-4">
              <div className={`relative z-10 mt-4 flex h-[1.375rem] w-[1.375rem] shrink-0 items-center justify-center rounded-full border ${isDone ? "border-green-400/40 bg-green-400/10" : isCancelled ? "border-white/[0.08] bg-white/[0.02]" : "border-white/20 bg-white/[0.06]"}`}>
                <div className={`h-1.5 w-1.5 rounded-full ${isDone ? "bg-green-400" : isCancelled ? "bg-white/20" : "bg-white/60"}`} />
              </div>

              <div className={`flex-1 rounded-xl border p-4 transition-colors ${isCancelled ? "border-white/[0.04] bg-white/[0.015] opacity-50" : "border-white/[0.06] bg-white/[0.03] hover:bg-white/[0.04]"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className={`font-semibold ${isCancelled ? "text-white/50" : "text-white"}`}>
                      {appt.service.name}
                    </p>
                    <p className="mt-0.5 text-xs text-white/30">
                      {appt.service.category.name} &middot; {appt.service.durationMin} min
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={appt.status as AppointmentStatus} />
                    {!isCancelled && (
                      <span className="flex items-center gap-1 text-sm font-bold text-white">
                        <Euro className="h-3 w-3 text-white/30" />
                        {appt.service.price.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-xs text-white/30">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(appt.scheduledAt), "d 'de' MMMM yyyy 'a las' HH:mm", { locale: es })}
                </div>

                {appt.adminNotes && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-xs text-white/40">
                    <FileText className="mt-0.5 h-3 w-3 shrink-0 text-white/25" />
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
