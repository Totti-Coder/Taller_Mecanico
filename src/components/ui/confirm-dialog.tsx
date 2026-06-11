"use client"

import { useEffect } from "react"
import { AlertTriangle, X } from "lucide-react"

type Props = {
  open:        boolean
  title:       string
  description?: string
  confirmLabel?: string
  onConfirm:   () => void
  onCancel:    () => void
  danger?:     boolean
}

export function ConfirmDialog({
  open, title, description,
  confirmLabel = "Eliminar",
  onConfirm, onCancel,
  danger = true,
}: Props) {
  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel() }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Panel */}
      <div className="relative w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#111] shadow-2xl">
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-lg text-white/30 transition-colors hover:text-white/60"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6">
          {/* Icon */}
          <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border ${danger ? "border-red-500/20 bg-red-500/10" : "border-white/10 bg-white/5"}`}>
            <AlertTriangle className={`h-5 w-5 ${danger ? "text-red-400" : "text-white/50"}`} />
          </div>

          {/* Text */}
          <h2 className="text-base font-bold text-white">{title}</h2>
          {description && (
            <p className="mt-1.5 text-sm text-white/40">{description}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 border-t border-white/[0.06] p-4">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/50 transition-colors hover:border-white/20 hover:text-white/80"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors ${danger ? "bg-red-500 hover:bg-red-600" : "bg-primary hover:bg-primary/80"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
