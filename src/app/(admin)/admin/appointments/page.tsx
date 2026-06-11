import type { Metadata } from "next"
import Link from "next/link"
import { getFilteredAppointments, getStatusCounts } from "@/server/queries/admin.queries"
import { AppointmentList } from "@/components/admin/appointment-list"
import { ArrowLeft } from "lucide-react"
import type { AppointmentStatus } from "@/types"

export const metadata: Metadata = { title: "Citas — Vilcon" }

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; border: string; dot: string }> = {
  PENDING:     { label: "Pendiente",   border: "border-yellow-400/20", dot: "bg-yellow-400"  },
  CONFIRMED:   { label: "Confirmada",  border: "border-white/20",      dot: "bg-white"        },
  IN_PROGRESS: { label: "En proceso",  border: "border-blue-400/20",   dot: "bg-blue-400"     },
  COMPLETED:   { label: "Completada",  border: "border-green-400/20",  dot: "bg-green-400"    },
  CANCELLED:   { label: "Cancelada",   border: "border-red-400/20",    dot: "bg-red-400"      },
}

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const params       = await searchParams
  const initialStatus = params.status ?? ""

  const [appointments, statusCounts] = await Promise.all([
    getFilteredAppointments(),   // all, no filters — client handles them
    getStatusCounts(),
  ])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Gestión</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Citas</h1>
      </div>

      {/* Status counters */}
      <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {(Object.entries(STATUS_CONFIG) as [AppointmentStatus, (typeof STATUS_CONFIG)[AppointmentStatus]][]).map(
          ([status, cfg], i, arr) => (
            <Link
              key={status}
              href={`/admin/appointments?status=${status}`}
              className={`group flex flex-col gap-2 rounded-xl border bg-white/[0.01] p-4 transition-all hover:bg-white/[0.03] sm:p-3 ${cfg.border} ${i === arr.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <div className={`h-1.5 w-5 rounded-full ${cfg.dot} opacity-60 transition-opacity group-hover:opacity-100`} />
              <span className="text-2xl font-black text-white sm:text-xl">{statusCounts[status] ?? 0}</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/35 leading-tight sm:text-[9px]">{cfg.label}</span>
            </Link>
          )
        )}
      </div>

      <AppointmentList appointments={appointments} initialStatus={initialStatus} />
    </div>
  )
}
