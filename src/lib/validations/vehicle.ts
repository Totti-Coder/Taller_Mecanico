import { z } from "zod"

export const vehicleSchema = z.object({
  brand: z.string().min(1, "La marca es obligatoria").trim(),
  model: z.string().min(1, "El modelo es obligatorio").trim(),
  year: z
    .number({ message: "El año debe ser un número" })
    .int()
    .min(1980, "Año demasiado antiguo")
    .max(new Date().getFullYear() + 1, "Año inválido"),
  licensePlate: z
    .string()
    .trim()
    .toUpperCase()                          // primero convertir a mayúsculas
    .regex(                                 // luego validar el patrón
      /^[0-9]{4}[A-Z]{3}$|^[A-Z]{1,2}[0-9]{4}[A-Z]{2}$/,
      "Matrícula española inválida (ej: 1234ABC)"
    ),
  fuelType: z.enum(["GASOLINE", "DIESEL", "ELECTRIC", "HYBRID"]),
  mileage: z
    .number()
    .int()
    .min(0, "El kilometraje no puede ser negativo")
    .optional()
    .nullable(),
})

export type VehicleInput = z.infer<typeof vehicleSchema>
