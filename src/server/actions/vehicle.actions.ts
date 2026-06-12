"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { vehicleSchema } from "@/lib/validations/vehicle"
import { sanitizeShort, sanitizePlate } from "@/lib/sanitize"
import { audit } from "@/lib/audit"
import type { ActionState, Vehicle } from "@/types"
import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

async function getIP() {
  const h = await headers()
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
}

async function requireAuth() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("No autorizado")
  return session.user
}

export async function createVehicleAction(
  _prev: ActionState<Vehicle> | undefined,
  formData: FormData
): Promise<ActionState<Vehicle>> {
  const user = await requireAuth()
  const ip   = await getIP()

  const raw = {
    brand:        formData.get("brand"),
    model:        formData.get("model"),
    year:         Number(formData.get("year")),
    licensePlate: formData.get("licensePlate"),
    fuelType:     formData.get("fuelType"),
    mileage:      formData.get("mileage") ? Number(formData.get("mileage")) : null,
  }

  const parsed = vehicleSchema.safeParse(raw)
  if (!parsed.success) {
    await audit({
      action: "INVALID_INPUT", userId: user.id, ipAddress: ip, success: false,
      detail: { resource: "vehicle", fields: Object.keys(parsed.error.flatten().fieldErrors) },
    })
    return {
      ok: false,
      error: "Revisa los datos del vehículo.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  // Sanitise before DB write (defence-in-depth on top of Zod)
  const safePlate = sanitizePlate(parsed.data.licensePlate)
  const safeBrand = sanitizeShort(parsed.data.brand, 50)
  const safeModel = sanitizeShort(parsed.data.model, 80)

  const existing = await prisma.vehicle.findUnique({ where: { licensePlate: safePlate } })
  if (existing) {
    return { ok: false, error: "Ya existe un vehículo con esa matrícula." }
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      ...parsed.data,
      brand:        safeBrand,
      model:        safeModel,
      licensePlate: safePlate,
      userId:       user.id,
    },
  })

  await audit({
    action:   "VEHICLE_CREATE",
    userId:   user.id,
    ipAddress: ip,
    resource: `vehicle:${vehicle.id}`,
    success:  true,
    detail:   { licensePlate: safePlate },
  })

  revalidatePath("/vehicles")
  return { ok: true, data: vehicle, message: "Vehículo añadido correctamente." }
}

export async function updateVehicleAction(
  vehicleId: string,
  formData: FormData
): Promise<ActionState<Vehicle>> {
  const user = await requireAuth()
  const ip   = await getIP()

  if (!/^[a-z0-9]{24,}$/i.test(vehicleId)) {
    return { ok: false, error: "Identificador de vehículo inválido." }
  }

  const existing = await prisma.vehicle.findFirst({
    where: { id: vehicleId, userId: user.id },
  })
  if (!existing) {
    await audit({
      action: "ACCESS_DENIED", userId: user.id, ipAddress: ip, success: false,
      detail: { resource: `vehicle:${vehicleId}`, reason: "not_found_or_not_owner" },
    })
    return { ok: false, error: "Vehículo no encontrado." }
  }

  const editSchema = vehicleSchema.omit({ licensePlate: true })
  const raw = {
    brand:    formData.get("brand"),
    model:    formData.get("model"),
    year:     Number(formData.get("year")),
    fuelType: formData.get("fuelType"),
    mileage:  formData.get("mileage") ? Number(formData.get("mileage")) : null,
  }

  const parsed = editSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revisa los datos del vehículo.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const safeBrand = sanitizeShort(parsed.data.brand, 50)
  const safeModel = sanitizeShort(parsed.data.model, 80)

  const updated = await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { ...parsed.data, brand: safeBrand, model: safeModel },
  })

  await audit({
    action:    "VEHICLE_UPDATE",
    userId:    user.id,
    ipAddress: ip,
    resource:  `vehicle:${vehicleId}`,
    success:   true,
    detail:    { licensePlate: existing.licensePlate },
  })

  revalidatePath("/vehicles")
  revalidatePath(`/vehicles/${vehicleId}`)
  return { ok: true, data: updated, message: "Vehículo actualizado." }
}

export async function deleteVehicleAction(vehicleId: string): Promise<ActionState> {
  const user = await requireAuth()
  const ip   = await getIP()

  // Validate vehicleId is a cuid-like string (prevent path traversal)
  if (!/^[a-z0-9]{24,}$/i.test(vehicleId)) {
    return { ok: false, error: "Identificador de vehículo inválido." }
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { id: vehicleId, userId: user.id }, // ownership check
  })
  if (!vehicle) {
    await audit({
      action: "ACCESS_DENIED", userId: user.id, ipAddress: ip, success: false,
      detail: { resource: `vehicle:${vehicleId}`, reason: "not_found_or_not_owner" },
    })
    return { ok: false, error: "Vehículo no encontrado." }
  }

  await prisma.vehicle.delete({ where: { id: vehicleId } })

  await audit({
    action:   "VEHICLE_DELETE",
    userId:   user.id,
    ipAddress: ip,
    resource: `vehicle:${vehicleId}`,
    success:  true,
    detail:   { licensePlate: vehicle.licensePlate },
  })

  revalidatePath("/vehicles")
  return { ok: true, data: undefined, message: "Vehículo eliminado." }
}
