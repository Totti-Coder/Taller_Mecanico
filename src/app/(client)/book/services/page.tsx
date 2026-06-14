import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getServiceCategories } from "@/server/queries/service.queries"
import { BookingStepper } from "@/components/booking/booking-stepper"
import {
  Droplets, Disc3, CircleDot, ScanSearch,
  Wrench, ArrowLeft, Clock, ChevronRight,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export const metadata: Metadata = { title: "Elegir servicio" }

const ICON_MAP: Record<string, LucideIcon> = {
  Wrench:         Droplets,
  CircleAlert:    Disc3,
  Circle:         CircleDot,
  ClipboardCheck: ScanSearch,
}

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Wrench
  return <Icon className={className} />
}

export default async function BookServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicleId?: string; categoryId?: string }>
}) {
  const params = await searchParams
  if (!params.vehicleId) redirect("/book")

  const categories = await getServiceCategories()

  /* ── Service list within a category ── */
  if (params.categoryId) {
    const cat = categories.find((c) => c.id === params.categoryId)
    if (!cat) redirect(`/book/services?vehicleId=${params.vehicleId}`)

    return (
      <div className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-10">
        <div className="mb-2">
          <h1 className="text-2xl font-black tracking-tight text-foreground">Reservar cita</h1>
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Con tu cuenta</p>
        </div>
        <div className="mx-auto max-w-2xl">
          <BookingStepper current={2} />

          <Link href={`/book/services?vehicleId=${params.vehicleId}`}
            className="mt-6 mb-4 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Link>

          <h2 className="mb-1 text-xl font-bold text-foreground">¿Qué servicio necesitas?</h2>
          <p className="mb-5 text-sm text-muted-foreground">Selecciona el tipo de trabajo a realizar.</p>

          <div className="mb-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
              {cat.name}
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2">
            {cat.services.map((svc) => (
              <Link
                key={svc.id}
                href={`/book/confirm?vehicleId=${params.vehicleId}&serviceId=${svc.id}`}
                className="group flex items-center justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary hover:bg-primary active:scale-[0.99]"
              >
                <div className="flex-1 pr-4">
                  <p className="font-semibold text-foreground transition-colors group-hover:text-white">{svc.name}</p>
                  <p className="mt-0.5 text-sm leading-snug text-muted-foreground transition-colors group-hover:text-white/70">{svc.description}</p>
                  <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground/60 transition-colors group-hover:text-white/60">
                    <Clock className="h-3 w-3" />
                    {svc.durationMin} min
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-bold text-foreground transition-colors group-hover:text-white">{svc.price.toFixed(2)} €</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 transition-colors group-hover:text-white" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ── Category grid ── */
  return (
    <div className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-10">
      <div className="mb-2">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Reservar cita</h1>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Con tu cuenta</p>
      </div>
      <div className="mx-auto max-w-2xl">
        <BookingStepper current={2} />

        <h2 className="mt-6 mb-1 text-xl font-bold text-foreground">Tipo de Intervención</h2>
        <p className="mb-6 text-sm text-muted-foreground">Selecciona la categoría de servicio que necesitas.</p>

        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/book/services?vehicleId=${params.vehicleId}&categoryId=${cat.id}`}
              className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-7 text-center transition-all hover:border-primary hover:bg-primary active:scale-95"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/50 transition-all group-hover:border-white/30 group-hover:bg-white/20">
                <CategoryIcon name={cat.icon} className="h-7 w-7 text-foreground transition-colors group-hover:text-white" />
              </div>
              <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-white">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
