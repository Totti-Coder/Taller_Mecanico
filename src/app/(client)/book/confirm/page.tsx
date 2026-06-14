import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getVehicleById } from "@/server/queries/vehicle.queries"
import { getServiceById } from "@/server/queries/service.queries"
import { getBookedSlotsRange } from "@/server/queries/appointment.queries"
import { BookingStepper } from "@/components/booking/booking-stepper"
import { ConfirmForm } from "@/components/booking/confirm-form"
import { Car, Wrench, Clock, Bell } from "lucide-react"
import { addDays } from "date-fns"

export const metadata: Metadata = { title: "Confirmar cita" }

export default async function BookConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicleId?: string; serviceId?: string }>
}) {
  const session = await auth()
  const params = await searchParams

  if (!params.vehicleId || !params.serviceId) redirect("/book")

  const [vehicle, service] = await Promise.all([
    getVehicleById(params.vehicleId, session!.user.id),
    getServiceById(params.serviceId),
  ])

  if (!vehicle || !service) redirect("/book")

  const bookedSlots = await getBookedSlotsRange(new Date(), addDays(new Date(), 30))

  return (
    <div className="mx-auto max-w-6xl px-6 pt-6 pb-8 md:px-10">
      <div className="mb-2">
        <h1 className="text-2xl font-black tracking-tight text-foreground">Reservar cita</h1>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Con tu cuenta</p>
      </div>
      <BookingStepper current={3} vehicleId={params.vehicleId} />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

        {/* Left: summary card — sticky */}
        <div className="lg:sticky lg:top-8">
          <div className="rounded-2xl border border-border bg-card p-6">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Resumen</p>

            {/* Vehicle */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                <Car className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground">{vehicle.brand} {vehicle.model}</p>
                <p className="text-xs text-muted-foreground">{vehicle.licensePlate}</p>
              </div>
            </div>

            <div className="my-5 border-t border-border" />

            {/* Service */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                <Wrench className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">{service.name}</p>
                <p className="text-xs text-muted-foreground">{service.category.name}</p>
              </div>
            </div>

            <div className="my-5 border-t border-border" />

            {/* Price + duration */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Precio</span>
                <span className="font-bold text-foreground">{service.price.toFixed(2)} €</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-primary/60" />
                  Duración estimada
                </span>
                <span className="font-semibold text-foreground/70">{service.durationMin} min</span>
              </div>
            </div>

            <div className="my-5 border-t border-border" />

            {/* Notice */}
            <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 px-3 py-3 text-sm font-medium text-foreground/70">
              <Bell className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>Recibirás un email para confirmar tu cita</span>
            </div>
          </div>
        </div>

        {/* Right: date picker + form */}
        <div>
          <ConfirmForm
            vehicle={vehicle}
            service={service}
            bookedSlots={bookedSlots}
          />
        </div>
      </div>
    </div>
  )
}
