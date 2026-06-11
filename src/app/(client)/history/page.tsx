import type { Metadata } from "next"
import { auth } from "@/lib/auth"
import { getAppointmentsByClient } from "@/server/queries/appointment.queries"
import { StatusBadge } from "@/components/shared/status-badge"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export const metadata: Metadata = { title: "Historial" }

export default async function HistoryPage() {
  const session = await auth()
  const all = await getAppointmentsByClient(session!.user.id)
  const past = all.filter((a) => a.status === "COMPLETED" || a.status === "CANCELLED")

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/dashboard" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/60 hover:bg-white/10 transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">Historial</p>
          <h1 className="text-xl font-black tracking-tight text-white">Todas las citas</h1>
        </div>
      </div>

      {past.length === 0 ? (
        <p className="text-center text-sm text-white/30">No tienes citas anteriores.</p>
      ) : (
        <div className="space-y-2">
          {past.map((appt) => (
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
      )}
    </div>
  )
}
