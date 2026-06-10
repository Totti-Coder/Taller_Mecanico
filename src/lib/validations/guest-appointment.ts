import { z } from "zod"

// Plate: 4-10 alphanumeric chars (covers ES, EU, and LATAM formats)
const PLATE_RE = /^[A-Z0-9]{4,10}$/

export const guestAppointmentSchema = z.object({
  // ── Contact ────────────────────────────────────────────────────────────
  guestName: z
    .string()
    .min(2,   "El nombre es demasiado corto")
    .max(100, "El nombre es demasiado largo"),

  guestEmail: z
    .string()
    .email("Email inválido")
    .max(254, "Email demasiado largo")
    .transform(v => v.toLowerCase().trim()),

  guestPhone: z
    .string()
    .max(20, "Teléfono demasiado largo")
    .optional()
    .or(z.literal("")),

  // ── Vehicle ────────────────────────────────────────────────────────────
  plate: z
    .string()
    .min(4, "Matrícula inválida")
    .max(10, "Matrícula inválida")
    .transform(v => v.toUpperCase().replace(/[\s-]/g, ""))
    .refine(v => PLATE_RE.test(v), "Formato de matrícula inválido"),

  vehicleBrand: z
    .string()
    .min(1, "Introduce la marca")
    .max(60, "Marca demasiado larga"),

  vehicleModel: z
    .string()
    .min(1, "Introduce el modelo")
    .max(60, "Modelo demasiado largo"),

  vehicleYear: z.coerce
    .number()
    .int()
    .min(1960, "Año inválido")
    .max(new Date().getFullYear() + 1, "Año inválido")
    .optional()
    .or(z.literal(NaN).transform(() => undefined)),

  // ── Booking ────────────────────────────────────────────────────────────
  serviceId: z
    .string()
    .min(1, "Selecciona un servicio"),

  scheduledAt: z.coerce
    .date()
    .refine(d => d > new Date(), "La fecha debe ser en el futuro"),

  clientNotes: z
    .string()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
})

export type GuestAppointmentInput = z.infer<typeof guestAppointmentSchema>
