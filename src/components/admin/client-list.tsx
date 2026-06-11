"use client"

import { useState, useMemo, useTransition } from "react"
import Link from "next/link"
import { Search, X, Car, Calendar, User, ShieldOff, ShieldCheck, Trash2, Loader2 } from "lucide-react"
import { blockClientAction, unblockClientAction, deleteClientAction } from "@/server/actions/client.actions"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

type Client = {
  id:          string
  name:        string
  email:       string
  phone:       string | null
  lockedUntil: Date | string | null
  _count:      { vehicles: number; appointments: number }
}

// Bloqueo manual = lockedUntil año >= 2098 (distingue de brute-force lockout)
function isManuallyBlocked(lockedUntil: Date | string | null): boolean {
  if (!lockedUntil) return false
  return new Date(lockedUntil).getFullYear() >= 2098
}

function ClientRow({ client }: { client: Client }) {
  const blocked = isManuallyBlocked(client.lockedUntil)
  const [blockPending,  startBlock]  = useTransition()
  const [deletePending, startDelete] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleBlock = () => {
    startBlock(async () => {
      if (blocked) await unblockClientAction(client.id)
      else         await blockClientAction(client.id)
    })
  }

  const handleDelete = () => setConfirmDelete(true)

  const confirmDeleteFn = () => {
    setConfirmDelete(false)
    startDelete(async () => { await deleteClientAction(client.id) })
  }

  return (
    <tr className={`group transition-colors hover:bg-white/[0.02] ${blocked ? "opacity-50" : ""}`}>
      {/* Cliente */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${blocked ? "bg-red-500/10 text-red-400" : "bg-white/[0.06] text-white/50"}`}>
            {client.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-white leading-tight">{client.name}</p>
            {blocked && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-red-500/25 bg-red-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-red-400">
                Bloqueado
              </span>
            )}
          </div>
        </div>
      </td>

      {/* Email */}
      <td className="px-4 py-3 text-sm text-white/40">{client.email}</td>

      {/* Teléfono */}
      <td className="px-4 py-3 text-sm text-white/40">{client.phone ?? "—"}</td>

      {/* Vehículos */}
      <td className="px-4 py-3 text-center">
        <span className="flex items-center justify-center gap-1 text-sm text-white/40">
          <Car className="h-3.5 w-3.5" />
          {client._count.vehicles}
        </span>
      </td>

      {/* Citas */}
      <td className="px-4 py-3 text-center">
        <span className="flex items-center justify-center gap-1 text-sm text-white/40">
          <Calendar className="h-3.5 w-3.5" />
          {client._count.appointments}
        </span>
      </td>

      {/* Acciones */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1.5">
          {/* Ver perfil */}
          <Link
            href={`/admin/clients/${client.id}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-primary/40 hover:text-primary"
            title="Ver perfil"
          >
            <User className="h-3.5 w-3.5" />
          </Link>

          {/* Bloquear / Desbloquear */}
          <button
            onClick={handleBlock}
            disabled={blockPending}
            title={blocked ? "Desbloquear cliente" : "Bloquear cliente"}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors disabled:opacity-50 ${
              blocked
                ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                : "border-white/[0.08] text-white/30 hover:border-amber-500/40 hover:text-amber-400"
            }`}
          >
            {blockPending
              ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
              : blocked
              ? <ShieldCheck className="h-3.5 w-3.5" />
              : <ShieldOff className="h-3.5 w-3.5" />}
          </button>

          {/* Eliminar */}
          <button
            onClick={handleDelete}
            disabled={deletePending}
            title="Eliminar cliente"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] text-white/30 transition-colors hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
          >
            {deletePending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        <ConfirmDialog
          open={confirmDelete}
          title={`¿Eliminar a "${client.name}"?`}
          description={`Se eliminarán sus ${client._count.appointments} cita(s) y ${client._count.vehicles} vehículo(s). Esta acción no se puede deshacer.`}
          confirmLabel="Sí, eliminar"
          onConfirm={confirmDeleteFn}
          onCancel={() => setConfirmDelete(false)}
        />
      </td>
    </tr>
  )
}

export function ClientList({ clients }: { clients: Client[] }) {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return clients
    return clients.filter(c =>
      c.name.toLowerCase().includes(q)  ||
      c.email.toLowerCase().includes(q) ||
      (c.phone ?? "").includes(q)
    )
  }, [query, clients])

  return (
    <>
      {/* Search */}
      <div className="mb-6 relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar por nombre, email o teléfono..."
          className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-10 text-sm text-white placeholder:text-white/25 focus:border-primary/40 focus:outline-none transition-colors"
        />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="mb-4 text-xs text-white/25">
        {filtered.length === 0
          ? "Sin resultados"
          : `${filtered.length} cliente${filtered.length !== 1 ? "s" : ""}${query ? ` para "${query}"` : ""}`}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] py-16 text-center text-sm text-white/25">
          {query ? `Sin coincidencias para "${query}"` : "No hay clientes registrados"}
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
              {filtered.map(client => (
                <ClientRow key={client.id} client={client} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
