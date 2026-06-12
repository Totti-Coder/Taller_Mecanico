"use client"

import { useState, useEffect, useRef } from "react"
import { cn }        from "@/lib/utils"
import {
  Droplets, Disc3, CircleDot, ScanSearch,
  Wrench, Clock, X, ArrowRight, Euro,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ServiceCategory } from "@/types"

// ── Icon map (DB icon field → Lucide component) ────────────────────────────

const ICON_MAP: Record<string, LucideIcon> = {
  Wrench:         Droplets,
  CircleAlert:    Disc3,
  Circle:         CircleDot,
  ClipboardCheck: ScanSearch,
}

function getCategoryIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Wrench
}

// ── Per-category accent colours (index-based, cycles) ─────────────────────

const ACCENTS = [
  { glow: "rgba(220,38,38,0.18)",   ring: "border-red-500/30",    iconBg: "bg-red-500/10",    iconText: "text-red-400",    pill: "bg-red-500/10 text-red-300"    },
  { glow: "rgba(59,130,246,0.18)",  ring: "border-blue-500/30",   iconBg: "bg-blue-500/10",   iconText: "text-blue-400",   pill: "bg-blue-500/10 text-blue-300"  },
  { glow: "rgba(245,158,11,0.18)",  ring: "border-amber-500/30",  iconBg: "bg-amber-500/10",  iconText: "text-amber-400",  pill: "bg-amber-500/10 text-amber-300"},
  { glow: "rgba(16,185,129,0.18)",  ring: "border-emerald-500/30",iconBg: "bg-emerald-500/10",iconText: "text-emerald-400",pill: "bg-emerald-500/10 text-emerald-300"},
]

// ── Modal ──────────────────────────────────────────────────────────────────

type ModalProps = {
  category: ServiceCategory
  accentIdx: number
  onClose: () => void
}

function CategoryModal({ category, accentIdx, onClose }: ModalProps) {
  const a    = ACCENTS[accentIdx % ACCENTS.length]
  const Icon = getCategoryIcon(category.icon)
  const ref  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 px-0 pb-0 backdrop-blur-sm sm:items-center sm:px-4"
      onClick={e => { if (!ref.current?.contains(e.target as Node)) onClose() }}
    >
      <div
        ref={ref}
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-white/[0.08] bg-[#0d0d0d] shadow-2xl sm:rounded-3xl"
        style={{ maxHeight: "90dvh" }}
      >
        {/* Header */}
        <div
          className="relative flex flex-col items-center px-6 pb-6 pt-8 text-center"
          style={{ background: `radial-gradient(ellipse at top, ${a.glow} 0%, transparent 70%)` }}
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className={cn(
            "mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2",
            a.ring, a.iconBg
          )}
            style={{ boxShadow: `0 0 32px ${a.glow}` }}
          >
            <Icon className={cn("h-8 w-8", a.iconText)} />
          </div>

          <h2 className="text-xl font-black text-white">{category.name}</h2>
          <p className="mt-1 text-xs text-white/40">
            {category.services.length} servicio{category.services.length !== 1 ? "s" : ""} disponible{category.services.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px bg-white/[0.06]" />

        {/* Service list */}
        <div className="overflow-y-auto" style={{ maxHeight: "50dvh" }}>
          {category.services.map((svc, i) => (
            <div key={svc.id}>
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white leading-snug">{svc.name}</p>
                  {svc.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-white/40 line-clamp-2">
                      {svc.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", a.pill)}>
                      <Euro className="h-3 w-3" />
                      {svc.price.toFixed(2)} €
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-white/40">
                      <Clock className="h-3 w-3" />
                      {svc.durationMin} min
                    </span>
                  </div>
                </div>
              </div>
              {i < category.services.length - 1 && (
                <div className="mx-5 h-px bg-white/[0.04]" />
              )}
            </div>
          ))}

          {category.services.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-white/30">
              Sin servicios disponibles en este momento.
            </p>
          )}
        </div>

        {/* CTA */}
        <div className="border-t border-white/[0.06] p-4">
          <a
            href="/reserve"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 active:scale-[0.99]"
          >
            Reservar cita <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  )
}

// ── Section ────────────────────────────────────────────────────────────────

export function ServiceCardsSection({ categories }: { categories: ServiceCategory[] }) {
  const [open, setOpen] = useState<ServiceCategory | null>(null)
  const openIdx = open ? categories.findIndex(c => c.id === open.id) : -1

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {categories.map((cat, i) => {
          const Icon = getCategoryIcon(cat.icon)
          const a    = ACCENTS[i % ACCENTS.length]

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setOpen(cat)}
              className="group flex flex-col items-center gap-3 rounded-2xl border border-white/[0.07] bg-surface p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_8px_24px_rgba(220,38,38,0.08)] cursor-pointer"
            >
              <div className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-300 group-hover:shadow-[0_0_16px_rgba(220,38,38,0.15)]",
                a.ring, a.iconBg,
                "group-hover:scale-110"
              )}>
                <Icon className={cn("h-6 w-6 transition-transform duration-300", a.iconText)} />
              </div>
              <div>
                <p className="font-bold text-foreground">{cat.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {cat.services.length} servicio{cat.services.length !== 1 ? "s" : ""}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {open && (
        <CategoryModal
          category={open}
          accentIdx={openIdx}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
