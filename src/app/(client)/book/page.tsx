import type { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { getVehiclesByUser } from "@/server/queries/vehicle.queries"
import { BookingStepper } from "@/components/booking/booking-stepper"
import { redirect } from "next/navigation"
import { Car, Plus, ArrowRight, CheckCircle2, XCircle } from "lucide-react"
import { WORKSHOP } from "@/lib/constants"

export const metadata: Metadata = { title: "Reservar cita" }

const FUEL_LABELS: Record<string, string> = {
  GASOLINE: "Gasolina", DIESEL: "Diésel", ELECTRIC: "Eléctrico", HYBRID: "Híbrido",
}

function getWorkshopStatus() {
  const now  = new Date()
  const hour = now.getHours()
  const day  = now.getDay()

  if (day === 0) return { open: false, line1: "Cerrado hoy (Domingo)", line2: "Abrimos el lunes a las 9:00h" }
  if (day === 6) {
    if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.satClose)
      return { open: true,  line1: "Abierto — Sábado", line2: `Cierra a las ${WORKSHOP.hours.satClose}:00h` }
    return { open: false, line1: "Cerrado (Sábado tarde)", line2: "Abrimos el lunes a las 9:00h" }
  }
  if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.close)
    return { open: true,  line1: "Abierto", line2: `Cierra a las ${WORKSHOP.hours.close}:00h` }
  if (hour < WORKSHOP.hours.open)
    return { open: false, line1: "Cerrado ahora", line2: `Abre hoy a las ${WORKSHOP.hours.open}:00h` }
  return { open: false, line1: "Cerrado", line2: "Abrimos mañana a las 9:00h" }
}

export default async function BookVehiclePage() {
  const session  = await auth()
  const vehicles = await getVehiclesByUser(session!.user.id)
  const ws       = getWorkshopStatus()

  if (vehicles.length === 0) redirect("/vehicles")

  return (
    <div className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-10">
      <div className="mb-2">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Reservar cita</h1>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Con tu cuenta</p>
      </div>

      <BookingStepper current={1} />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

        {/* Left: workshop status — sticky */}
        <div className="lg:sticky lg:top-8">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Estado del taller</p>
            <div className="flex items-center gap-2.5">
              {ws.open
                ? <CheckCircle2 className="h-5 w-5 text-green-500" />
                : <XCircle      className="h-5 w-5 text-muted-foreground/50" />}
              <p className={`text-lg font-bold ${ws.open ? "text-green-600" : "text-muted-foreground"}`}>{ws.line1}</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{ws.line2}</p>
            <div className="mt-4 border-t border-border pt-4 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">Horario</p>
              {[
                { day: "Lunes – Viernes", hours: "9:00 – 18:00" },
                { day: "Sábado",          hours: "9:00 – 14:00" },
                { day: "Domingo",         hours: "Cerrado"       },
              ].map(({ day, hours }) => (
                <div key={day} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{day}</span>
                  <span className={hours === "Cerrado" ? "text-base font-bold text-foreground" : "text-base font-bold text-foreground"}>{hours}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: vehicle selection card */}
        <div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-1 text-xl font-bold text-foreground">¿Con qué vehículo vienes?</h2>
            <p className="mb-5 text-sm text-muted-foreground">Selecciona el coche para el que quieres reservar la cita.</p>

            <div className="space-y-2">
              {vehicles.map((v) => (
                <Link key={v.id} href={`/book/services?vehicleId=${v.id}`}
                  className="group flex items-center justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary hover:bg-primary active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 transition-colors group-hover:border-white/30 group-hover:bg-white/20">
                      <Car className="h-5 w-5 text-primary transition-colors group-hover:text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground transition-colors group-hover:text-white">
                        {v.brand} {v.model} <span className="text-muted-foreground/60 group-hover:text-white/70">({v.year})</span>
                      </p>
                      <p className="text-sm text-muted-foreground transition-colors group-hover:text-white/70">{v.licensePlate} · {FUEL_LABELS[v.fuelType]}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/30 transition-colors group-hover:text-white" />
                </Link>
              ))}
            </div>

            <div className="mt-4">
              <Link href="/vehicles"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
              >
                <Plus className="h-4 w-4" />
                Añadir nuevo vehículo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
