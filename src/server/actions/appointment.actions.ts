"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { appointmentSchema, updateStatusSchema } from "@/lib/validations/appointment"
import { sanitizeText } from "@/lib/sanitize"
import { audit } from "@/lib/audit"
import type { ActionState, Appointment } from "@/types"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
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

export async function createAppointmentAction(
  _prev: ActionState<Appointment> | undefined,
  formData: FormData
): Promise<ActionState<Appointment>> {
  const user = await requireAuth()
  const ip   = await getIP()

  const raw = {
    vehicleId:   formData.get("vehicleId"),
    serviceId:   formData.get("serviceId"),
    scheduledAt: formData.get("scheduledAt"),
    clientNotes: formData.get("clientNotes") || undefined,
  }

  const parsed = appointmentSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Datos de la cita inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  // Validate vehicleId and serviceId format
  const idRe = /^[a-z0-9]{24,}$/i
  if (!idRe.test(parsed.data.vehicleId) || !idRe.test(parsed.data.serviceId)) {
    return { ok: false, error: "Datos inválidos." }
  }

  // Ownership check — client can only book their own vehicles
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: parsed.data.vehicleId, userId: user.id },
  })
  if (!vehicle) {
    await audit({
      action: "ACCESS_DENIED", userId: user.id, ipAddress: ip, success: false,
      detail: { reason: "vehicle_not_owned", vehicleId: parsed.data.vehicleId },
    })
    return { ok: false, error: "Vehículo no encontrado." }
  }

  // Concurrent slot check — cross-table, inside a transaction to prevent race conditions.
  // We check BOTH authenticated appointments and guest appointments for the same slot.
  const slotTaken = await prisma.$transaction(async (tx) => {
    const authConflict = await tx.appointment.findFirst({
      where: { scheduledAt: parsed.data.scheduledAt, status: { notIn: ["CANCELLED"] } },
      select: { id: true },
    })
    if (authConflict) return true

    const guestConflict = await tx.guestAppointment.findFirst({
      where: { scheduledAt: parsed.data.scheduledAt, status: { in: ["CONFIRMED", "PENDING_CONFIRMATION"] } },
      select: { id: true },
    })
    return !!guestConflict
  })
  if (slotTaken) {
    return { ok: false, error: "Ese horario ya no está disponible. Elige otro." }
  }

  // Sanitise free-text before storage
  const safeNotes = parsed.data.clientNotes
    ? sanitizeText(parsed.data.clientNotes)
    : undefined

  const appointment = await prisma.appointment.create({
    data: {
      clientId:    user.id,
      vehicleId:   parsed.data.vehicleId,
      serviceId:   parsed.data.serviceId,
      scheduledAt: parsed.data.scheduledAt,
      clientNotes: safeNotes,
    },
    include: {
      vehicle: true,
      service: { include: { category: true } },
      client:  { select: { id: true, name: true, email: true, phone: true } },
    },
  })

  await audit({
    action:   "APPOINTMENT_CREATE",
    userId:   user.id,
    ipAddress: ip,
    resource: `appointment:${appointment.id}`,
    success:  true,
    detail:   {
      vehicleId: parsed.data.vehicleId,
      serviceId: parsed.data.serviceId,
      scheduledAt: parsed.data.scheduledAt.toISOString(),
    },
  })

  revalidatePath("/dashboard")
  redirect("/dashboard?booked=1")
}

export async function cancelAppointmentAction(
  formData: FormData
): Promise<ActionState> {
  const user = await requireAuth()
  const ip   = await getIP()

  const appointmentId = formData.get("appointmentId")?.toString()
  if (!appointmentId) return { ok: false, error: "Datos inválidos." }

  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, clientId: user.id },
    select: { id: true, status: true },
  })

  if (!appointment) {
    await audit({
      action: "ACCESS_DENIED", userId: user.id, ipAddress: ip, success: false,
      detail: { reason: "appointment_not_owned", appointmentId },
    })
    return { ok: false, error: "Cita no encontrada." }
  }

  if (!["PENDING", "CONFIRMED"].includes(appointment.status)) {
    return { ok: false, error: "Esta cita no se puede cancelar." }
  }

  await prisma.appointment.update({
    where: { id: appointmentId },
    data:  { status: "CANCELLED" },
  })

  await audit({
    action:    "APPOINTMENT_CANCEL",
    userId:    user.id,
    ipAddress: ip,
    resource:  `appointment:${appointmentId}`,
    success:   true,
    detail:    { cancelledBy: "client" },
  })

  revalidatePath("/dashboard")
  return { ok: true, data: undefined, message: "Cita cancelada." }
}

export async function updateAppointmentStatusAction(
  formData: FormData
): Promise<ActionState> {
  const user = await requireAuth()
  const ip   = await getIP()

  // Only ADMIN can change appointment status
  if (user.role !== "ADMIN") {
    await audit({
      action: "ACCESS_DENIED", userId: user.id, ipAddress: ip, success: false,
      detail: { reason: "insufficient_role", required: "ADMIN" },
    })
    return { ok: false, error: "Sin permisos." }
  }

  const raw = {
    appointmentId: formData.get("appointmentId"),
    status:        formData.get("status"),
    adminNotes:    formData.get("adminNotes") || undefined,
  }

  const parsed = updateStatusSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, error: "Datos inválidos." }
  }

  // Sanitise admin notes
  const safeNotes = parsed.data.adminNotes
    ? sanitizeText(parsed.data.adminNotes)
    : undefined

  const updated = await prisma.appointment.update({
    where: { id: parsed.data.appointmentId },
    data: {
      status:     parsed.data.status as never,
      ...(safeNotes && { adminNotes: safeNotes }),
    },
  })

  await audit({
    action:   "APPOINTMENT_STATUS_CHANGE",
    userId:   user.id,
    ipAddress: ip,
    resource: `appointment:${parsed.data.appointmentId}`,
    success:  true,
    detail:   { newStatus: parsed.data.status },
  })

  revalidatePath("/admin")
  return { ok: true, data: undefined, message: "Estado actualizado." }
}
