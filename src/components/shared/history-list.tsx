import Link from "next/link"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { StatusBadge } from "@/components/shared/status-badge"

type Appt = {
  id: string
  scheduledAt: Date | string
  service: { name: string }
  vehicle: { licensePlate: string }
  status: string
}

export function HistoryList({ appointments }: { appointments: Appt[] }) {
  const visible = appointments.slice(0, 5)

  return (
    <>
      <div className="space-y-2">
        {visible.map((appt) => (
          <div key={appt.id}
            className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-card/50 px-4 py-3 opacity-60">
            <div>
              <p className="text-sm font-medium text-white">{appt.service.name}</p>
              <p className="text-xs text-white/30">
                {format(new Date(appt.scheduledAt), "dd/MM/yyyy", { locale: es })} · {appt.vehicle.licensePlate}
              </p>
            </div>
            <StatusBadge status={appt.status as any} />
          </div>
        ))}
      </div>

      {appointments.length > 5 && (
        <Link
          href="/history"
          className="mt-3 flex w-full items-center justify-center rounded-xl border border-white/[0.07] py-2.5 text-sm font-medium text-white/40 transition-colors hover:text-white/70"
        >
          Ver historial completo ({appointments.length - 5} más)
        </Link>
      )}
    </>
  )
}
