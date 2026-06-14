import type { Metadata } from "next"
import { getFilteredAppointments } from "@/server/queries/admin.queries"
import { AppointmentList } from "@/components/admin/appointment-list"

export const metadata: Metadata = { title: "Citas — Vilcon" }

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const params        = await searchParams
  const initialStatus = params.status ?? ""
  const appointments  = await getFilteredAppointments()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Gestión</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Mis citas</h1>
      </div>

      <AppointmentList appointments={appointments} initialStatus={initialStatus} />
    </div>
  )
}
