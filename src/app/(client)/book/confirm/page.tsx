import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getVehicleById } from "@/server/queries/vehicle.queries"
import { getServiceById } from "@/server/queries/service.queries"
import { getBookedSlotsRange } from "@/server/queries/appointment.queries"
import { BookingStepper } from "@/components/booking/booking-stepper"
import { ConfirmForm } from "@/components/booking/confirm-form"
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

  // Prefetch ALL booked slots (auth + guest) for the next 30 days
  const bookedSlots = await getBookedSlotsRange(new Date(), addDays(new Date(), 30))

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <BookingStepper current={3} />
      <ConfirmForm
        vehicle={vehicle}
        service={service}
        bookedSlots={bookedSlots}
      />
    </div>
  )
}
