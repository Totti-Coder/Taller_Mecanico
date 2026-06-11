"use client"

import { useActionState, useEffect, useState } from "react"
import { createServiceAction } from "@/server/actions/service.actions"
import { Plus, Loader2, X, AlertCircle } from "lucide-react"

const inputCls =
  "w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/25 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-colors"

export function AddServiceForm({ categoryId }: { categoryId: string }) {
  const [open, setOpen] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [state, formAction, isPending] = useActionState(createServiceAction, undefined)

  useEffect(() => {
    if (state?.ok) {
      setOpen(false)
      setFormKey(k => k + 1)
    }
  }, [state])

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-dashed border-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/30 transition-colors hover:border-primary/30 hover:text-primary"
      >
        <Plus className="h-3.5 w-3.5" />
        Añadir servicio
      </button>
    )
  }

  return (
    <form key={formKey} action={formAction} className="mt-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-primary/70">Nuevo servicio</span>
        <button type="button" onClick={() => setOpen(false)} className="text-white/25 hover:text-white/50">
          <X className="h-4 w-4" />
        </button>
      </div>

      <input type="hidden" name="categoryId" value={categoryId} />

      {state && !state.ok && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2 text-xs text-red-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/30">Nombre</label>
          <input name="name" placeholder="Ej. Cambio de aceite" className={inputCls} required />
          {state && !state.ok && state.fieldErrors?.name && (
            <p className="mt-0.5 text-[10px] text-red-400">{state.fieldErrors.name[0]}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/30">Precio (€)</label>
          <input name="price" type="number" step="0.01" min="0" placeholder="29.99" className={inputCls} required />
          {state && !state.ok && state.fieldErrors?.price && (
            <p className="mt-0.5 text-[10px] text-red-400">{state.fieldErrors.price[0]}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/30">Duración (min)</label>
          <input name="durationMin" type="number" min="5" placeholder="45" className={inputCls} required />
          {state && !state.ok && state.fieldErrors?.durationMin && (
            <p className="mt-0.5 text-[10px] text-red-400">{state.fieldErrors.durationMin[0]}</p>
          )}
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/30">Descripción</label>
          <textarea name="description" placeholder="Breve descripción del servicio..." rows={2} className={`${inputCls} resize-none`} required />
          {state && !state.ok && state.fieldErrors?.description && (
            <p className="mt-0.5 text-[10px] text-red-400">{state.fieldErrors.description[0]}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/40 transition-colors hover:text-white/60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary/80 disabled:opacity-60"
        >
          {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
          {isPending ? "Creando..." : "Crear servicio"}
        </button>
      </div>
    </form>
  )
}
