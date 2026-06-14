import type { Metadata } from "next"
import { getAdminClients } from "@/server/queries/admin.queries"
import { ClientList } from "@/components/admin/client-list"

export const metadata: Metadata = { title: "Clientes — Vilcon" }

export default async function AdminClientsPage() {
  const clients = await getAdminClients()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Gestión</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Clientes</h1>
      </div>

      <ClientList clients={clients} />
    </div>
  )
}
