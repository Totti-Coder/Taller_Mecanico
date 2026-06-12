import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getAppointmentsByClient } from "@/server/queries/appointment.queries"
import { HistoryList } from "@/components/shared/history-list"
import { HistoryFilters } from "@/components/history/history-filters"
import { ArrowLeft, CalendarX } from "lucide-react"

export const metadata: Metadata = { title: "Historial" }

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const { status, q } = await searchParams
  const session = await auth()
  const all = await getAppointmentsByClient(session!.user.id)

  const past = all.filter((a) =>
    a.status === "COMPLETED" || a.status === "CANCELLED"
  )

  const needle = q?.toLowerCase().trim() ?? ""

  const filtered = past.filter((a) => {
    if (status && a.status !== status) return false
    if (needle) {
      return (
        a.service.name.toLowerCase().includes(needle) ||
        a.vehicle.licensePlate.toLowerCase().includes(needle) ||
        a.service.category.name.toLowerCase().includes(needle)
      )
    }
    return true
  })

  const counts = {
    total:     past.length,
    completed: past.filter((a) => a.status === "COMPLETED").length,
    cancelled: past.filter((a) => a.status === "CANCELLED").length,
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 pb-28">

      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/60 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
            Mis citas
          </p>
          <h1 className="truncate text-xl font-black tracking-tight text-white">
            Historial completo
          </h1>
        </div>
      </div>

      {/* Stats row */}
      <div className="mb-5 grid grid-cols-3 gap-2">
        {[
          { label: "Total",      count: counts.total     },
          { label: "Completadas", count: counts.completed },
          { label: "Canceladas", count: counts.cancelled  },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 text-center"
          >
            <p className="text-lg font-black text-white">{s.count}</p>
            <p className="text-[11px] text-white/35">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-5">
        <Suspense>
          <HistoryFilters />
        </Suspense>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03]">
            <CalendarX className="h-6 w-6 text-white/20" />
          </div>
          <p className="text-sm text-white/35">
            No hay citas en esta categoría.
          </p>
        </div>
      ) : (
        <HistoryList appointments={filtered} />
      )}
    </div>
  )
}
