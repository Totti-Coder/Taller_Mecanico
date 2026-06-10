import { z } from "zod"

export const appointmentSchema = z.object({
  vehicleId: z.string().cuid("Vehículo inválido"),
  serviceId: z.string().cuid("Servicio inválido"),
  scheduledAt: z.coerce
    .date()
    .refine(
      (d) => d > new Date(),
      "La fecha debe ser en el futuro"
    ),
  clientNotes: z.string().max(500, "Máximo 500 caracteres").optional(),
})

export const updateStatusSchema = z.object({
  appointmentId: z.string().cuid(),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
  ]),
  adminNotes: z.string().max(1000).optional(),
})

export type AppointmentInput = z.infer<typeof appointmentSchema>
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>
