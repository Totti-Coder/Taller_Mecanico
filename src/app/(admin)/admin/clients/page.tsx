import type { Metadata } from "next"
import Link from "next/link"
import { getAdminClients } from "@/server/queries/admin.queries"
import { Search, User, Car, Calendar } from "lucide-react"

export const metadata: Metadata = { title: "Clientes — Vilcon" }

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params  = await searchParams
  const search  = params.q?.trim() || undefined
  const clients = await getAdminClients(search)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Gestión</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Clientes</h1>
      </div>

      <form method="GET" className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
          <input
            type="text" name="q" defaultValue={params.q ?? ""}
            placeholder="Buscar por nombre, email o teléfono..."
            className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus:border-primary/40 focus:outline-none"
          />
        </div>
        <button type="submit" className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
          Buscar
        </button>
        {search && (
          <Link href="/admin/clients" className="flex h-10 items-center rounded-xl border border-white/[0.08] px-4 text-sm text-white/40 transition-colors hover:text-white">
            Limpiar
          </Link>
        )}
      </form>

      <p className="mb-4 text-xs text-white/25">
        {clients.length === 0 ? "Sin resultados" : `${clients.length} cliente${clients.length !== 1 ? "s" : ""}`}
      </p>

      {clients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] py-16 text-center text-sm text-white/25">
          {search ? "Sin coincidencias" : "No hay clientes registrados"}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.03]">
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Cliente</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Email</th>
                <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Teléfono</th>
                <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-widest text-white/30">Vehículos</th>
                <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-widest text-white/30">Citas</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {clients.map(client => (
                <tr key={client.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold text-white/50">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-white">{client.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/40">{client.email}</td>
                  <td className="px-4 py-3 text-white/40">{client.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="flex items-center justify-center gap-1 text-white/50">
                      <Car className="h-3.5 w-3.5" />
                      {client._count.vehicles}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="flex items-center justify-center gap-1 text-white/50">
                      <Calendar className="h-3.5 w-3.5" />
                      {client._count.appointments}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/clients/${client.id}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-primary/40 hover:text-primary"
                      title="Ver perfil"
                    >
                      <User className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
