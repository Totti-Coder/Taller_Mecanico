"use client"

import { useActionState, useEffect, useState } from "react"
import { createCategoryAction } from "@/server/actions/service.actions"
import { FolderPlus, Loader2, X, AlertCircle } from "lucide-react"

const inputCls =
  "w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-colors"

export function AddCategoryForm() {
  const [open, setOpen] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [state, formAction, isPending] = useActionState(createCategoryAction, undefined)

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
        className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
      >
        <FolderPlus className="h-4 w-4" />
        Nueva categoría
      </button>
    )
  }

  return (
    <form key={formKey} action={formAction} className="rounded-xl border border-border bg-muted/40 p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Nueva categoría</p>
        <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground/50 hover:text-muted-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>

      {state && !state.ok && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.08] px-3 py-2 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Nombre</label>
          <input name="name" placeholder="Ej. Frenos" className={inputCls} required />
          {state && !state.ok && state.fieldErrors?.name && (
            <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.name[0]}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Icono (emoji)</label>
          <input name="icon" placeholder="🔧" className={inputCls} required />
          {state && !state.ok && state.fieldErrors?.icon && (
            <p className="mt-0.5 text-[10px] text-red-500">{state.fieldErrors.icon[0]}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/80 disabled:opacity-60"
        >
          {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <FolderPlus className="h-3 w-3" />}
          {isPending ? "Creando..." : "Crear categoría"}
        </button>
      </div>
    </form>
  )
}
