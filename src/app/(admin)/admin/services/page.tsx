import type { Metadata } from "next"
import type { LucideIcon } from "lucide-react"
import {
  Wrench, CircleAlert, Circle, ClipboardCheck,
  Zap, Car, Droplets, Settings, Shield, Gauge, Fuel,
  Package, Euro, LayoutGrid, CheckCircle2,
} from "lucide-react"
import { getAdminServices } from "@/server/queries/admin.queries"
import { ServiceRow } from "@/components/admin/service-row"
import { AddServiceForm } from "@/components/admin/add-service-form"
import { AddCategoryForm } from "@/components/admin/add-category-form"

export const metadata: Metadata = { title: "Servicios — Vilcon" }

// Map Lucide icon names stored in DB → actual components
const ICON_MAP: Record<string, LucideIcon> = {
  Wrench, CircleAlert, Circle, ClipboardCheck,
  Zap, Car, Droplets, Settings, Shield, Gauge, Fuel,
}

// One accent palette per category (cycles if more than 5 categories)
const ACCENTS = [
  {
    bar: "bg-rose-500",    price: "text-rose-600",    priceBg: "bg-rose-500/10 border-rose-500/25",
    toggleOn: "bg-rose-500",
    headerIcon: "text-rose-500", headerBg: "bg-rose-500/[0.06] border-rose-500/20",
    dot: "bg-rose-500",
  },
  {
    bar: "bg-blue-500",    price: "text-blue-600",    priceBg: "bg-blue-500/10 border-blue-500/25",
    toggleOn: "bg-blue-500",
    headerIcon: "text-blue-500", headerBg: "bg-blue-500/[0.06] border-blue-500/20",
    dot: "bg-blue-500",
  },
  {
    bar: "bg-amber-500",   price: "text-amber-600",   priceBg: "bg-amber-500/10 border-amber-500/25",
    toggleOn: "bg-amber-500",
    headerIcon: "text-amber-500", headerBg: "bg-amber-500/[0.06] border-amber-500/20",
    dot: "bg-amber-500",
  },
  {
    bar: "bg-emerald-500", price: "text-emerald-600", priceBg: "bg-emerald-500/10 border-emerald-500/25",
    toggleOn: "bg-emerald-500",
    headerIcon: "text-emerald-500", headerBg: "bg-emerald-500/[0.06] border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  {
    bar: "bg-purple-500",  price: "text-purple-600",  priceBg: "bg-purple-500/10 border-purple-500/25",
    toggleOn: "bg-purple-500",
    headerIcon: "text-purple-500", headerBg: "bg-purple-500/[0.06] border-purple-500/20",
    dot: "bg-purple-500",
  },
]

export default async function AdminServicesPage() {
  const categories = await getAdminServices()

  const totalServices  = categories.reduce((s, c) => s + c.services.length, 0)
  const totalActive    = categories.reduce((s, c) => s + c.services.filter(sv => sv.isActive).length, 0)
  const allPrices      = categories.flatMap(c => c.services.filter(sv => sv.isActive).map(sv => sv.price))
  const avgPrice       = allPrices.length ? allPrices.reduce((s, p) => s + p, 0) / allPrices.length : 0
  const totalBookings  = categories.reduce((s, c) => s + c.services.reduce((ss, sv) => ss + sv._count.appointments, 0), 0)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-10">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Catálogo</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Servicios</h1>
      </div>

      {/* ── Stats strip ───────────────────────────────────────────────────── */}
      <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-muted/50">
            <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="text-xl font-black text-foreground">{totalServices}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Servicios</p>
        </div>
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-4">
          <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <p className="text-xl font-black text-foreground">{totalActive}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Activos</p>
        </div>
        <div className="rounded-xl border border-primary/15 bg-primary/[0.04] p-4">
          <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <Euro className="h-3.5 w-3.5 text-primary" />
          </div>
          <p className="text-xl font-black text-foreground">{avgPrice > 0 ? `${avgPrice.toFixed(0)}€` : "—"}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Precio medio</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-muted/50">
            <ClipboardCheck className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="text-xl font-black text-foreground">{totalBookings}</p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Reservas</p>
        </div>
      </div>

      {/* ── Category list ──────────────────────────────────────────────────── */}
      <div className="space-y-10">
        {categories.map((category, idx) => {
          const accent   = ACCENTS[idx % ACCENTS.length]
          const Icon     = ICON_MAP[category.icon] ?? Package
          const prices   = category.services.filter(s => s.isActive).map(s => s.price)
          const minPrice = prices.length ? Math.min(...prices) : null
          const maxPrice = prices.length ? Math.max(...prices) : null
          const activeCount = category.services.filter(s => s.isActive).length

          return (
            <div key={category.id}>
              {/* Category header */}
              <div className={`mb-4 flex items-center justify-between rounded-2xl border p-4 ${accent.headerBg}`}>
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${accent.headerBg}`}>
                    <Icon className={`h-4.5 w-4.5 ${accent.headerIcon}`} />
                  </div>
                  <div>
                    <p className="font-black tracking-tight text-foreground">{category.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {activeCount} activo{activeCount !== 1 ? "s" : ""}
                      {minPrice !== null && (
                        <span> · {minPrice === maxPrice ? `${minPrice.toFixed(0)}€` : `${minPrice.toFixed(0)}€ – ${maxPrice!.toFixed(0)}€`}</span>
                      )}
                    </p>
                  </div>
                </div>
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
              </div>

              {/* Services */}
              {category.services.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  {category.services.map(service => (
                    <ServiceRow
                      key={service.id}
                      service={service}
                      accent={{
                        bar:      accent.bar,
                        price:    accent.price,
                        priceBg:  accent.priceBg,
                        toggleOn: accent.toggleOn,
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-border py-8">
                  <p className="text-xs text-muted-foreground/60">Sin servicios en esta categoría</p>
                </div>
              )}

              {/* Add service */}
              <div className="mt-3">
                <AddServiceForm categoryId={category.id} />
              </div>
            </div>
          )
        })}

        {/* Empty state */}
        {categories.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/40">
              <Package className="h-6 w-6 text-muted-foreground/40" />
            </div>
            <p className="font-bold text-muted-foreground">Sin categorías aún</p>
            <p className="mt-1 text-sm text-muted-foreground/60">Crea una categoría para empezar</p>
          </div>
        )}

        {/* Add category */}
        <div className="pt-2">
          <AddCategoryForm />
        </div>
      </div>
    </div>
  )
}
