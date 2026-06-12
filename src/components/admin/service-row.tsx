"use client"

import { useActionState, useEffect, useState, useTransition } from "react"
import { updateServiceAction, toggleServiceActiveAction, deleteServiceAction } from "@/server/actions/service.actions"
import { Clock, Pencil, Trash2, Loader2, X, Check, AlertCircle } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"

type Service = {
  id:          string
  name:        string
  description: string
  price:       number
  durationMin: number
  isActive:    boolean
  categoryId:  string
  _count:      { appointments: number }
}

type Accent = {
  bar:       string
  price:     string
  priceBg:   string
  toggleOn:  string
}

const inputCls =
  "w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-colors"

export function ServiceRow({ service, accent }: { service: Service; accent: Accent }) {
  const [isEditing, setIsEditing]     = useState(false)
  const [localActive, setLocalActive] = useState(service.isActive)
  const [togglePending, startToggle]  = useTransition()
  const [deletePending, startDelete]    = useTransition()
  const [deleteError, setDeleteError]   = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen]   = useState(false)
  const [state, formAction, isPending] = useActionState(updateServiceAction, undefined)

  useEffect(() => {
    if (state?.ok) setIsEditing(false)
  }, [state])

  const handleToggle = () => {
    setLocalActive(v => !v)
    startToggle(async () => {
      const result = await toggleServiceActiveAction(service.id)
      if (!result.ok) setLocalActive(service.isActive)
    })
  }

  const handleDelete = () => {
    setDeleteError(null)
    setConfirmOpen(true)
  }

  const confirmDelete = () => {
    setConfirmOpen(false)
    startDelete(async () => {
      const result = await deleteServiceAction(service.id)
      if (!result.ok) setDeleteError(result.error)
    })
  }

  return (
    <div className={`group border-b border-border/50 last:border-b-0 transition-all ${!localActive ? "opacity-40" : ""}`}>
      {/* Main row */}
      <div className="relative flex items-stretch gap-0">
        {/* Colored left accent bar */}
        <div className={`w-0.5 shrink-0 rounded-full my-3 ml-4 ${localActive ? accent.bar : "bg-border"} transition-colors`} />

        {/* Info */}
        <div className="flex min-w-0 flex-1 items-center gap-5 px-4 py-4">
          {/* Toggle */}
          <button
            onClick={handleToggle}
            disabled={togglePending}
            title={localActive ? "Desactivar" : "Activar"}
            className={`relative shrink-0 h-4 w-7 rounded-full transition-colors ${localActive ? accent.toggleOn : "bg-border"} ${togglePending ? "opacity-50" : ""}`}
          >
            <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${localActive ? "translate-x-3.5" : "translate-x-0.5"}`} />
          </button>
          <div className="min-w-0">
            <p className="font-semibold leading-tight text-foreground">{service.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground/70">{service.description}</p>
            {service._count.appointments > 0 && (
              <p className="mt-1 text-[10px] font-medium text-muted-foreground/40">
                {service._count.appointments} reserva{service._count.appointments !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>

        {/* Duration + Price + Actions */}
        <div className="flex shrink-0 items-center gap-3 pr-4">
          <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground/60">
            <Clock className="h-3 w-3" />
            {service.durationMin} min
          </span>

          {/* Price badge */}
          <div className={`rounded-lg border px-3 py-1.5 text-center min-w-[72px] ${localActive ? accent.priceBg : "bg-muted/30 border-border"}`}>
            <p className={`text-base font-black tabular-nums ${localActive ? accent.price : "text-muted-foreground/60"}`}>
              {service.price.toFixed(2)}€
            </p>
          </div>

          {/* Edit / Delete */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setIsEditing(v => !v)}
              title={isEditing ? "Cerrar" : "Editar"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              {isEditing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={handleDelete}
              disabled={deletePending}
              title="Eliminar"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-red-500/40 hover:text-red-500 disabled:opacity-50"
            >
              {deletePending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Delete error */}
      {deleteError && (
        <div className="mx-4 mb-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {deleteError}
        </div>
      )}

      {/* Inline edit form */}
      {isEditing && (
        <form action={formAction} className="mx-4 mb-4 rounded-xl border border-border bg-muted/30 p-4">
          <input type="hidden" name="id"         value={service.id} />
          <input type="hidden" name="categoryId" value={service.categoryId} />

          {state && !state.ok && (
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2 text-xs text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />{state.error}
            </div>
          )}

          <div className="mb-3 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Nombre</label>
              <input name="name" defaultValue={service.name} className={inputCls} required />
              {state?.ok === false && state.fieldErrors?.name && <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.name[0]}</p>}
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Precio (€)</label>
              <input name="price" type="number" step="0.01" min="0" defaultValue={service.price} className={inputCls} required />
              {state?.ok === false && state.fieldErrors?.price && <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.price[0]}</p>}
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Duración (min)</label>
              <input name="durationMin" type="number" min="5" defaultValue={service.durationMin} className={inputCls} required />
              {state?.ok === false && state.fieldErrors?.durationMin && <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.durationMin[0]}</p>}
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Descripción</label>
              <textarea name="description" defaultValue={service.description} rows={2} className={`${inputCls} resize-none`} required />
              {state?.ok === false && state.fieldErrors?.description && <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.description[0]}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setIsEditing(false)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
              Cancelar
            </button>
            <button type="submit" disabled={isPending}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/80 disabled:opacity-60">
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              {isPending ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={`¿Eliminar "${service.name}"?`}
        description="Esta acción no se puede deshacer."
        confirmLabel="Sí, eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
