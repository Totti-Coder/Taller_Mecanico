import { prisma } from "@/lib/prisma"
import { startOfDay, endOfDay } from "date-fns"
import type { AppointmentStatus } from "@/types"

const appointmentInclude = {
  vehicle: true,
  service: { include: { category: true } },
  client:  { select: { id: true, name: true, email: true, phone: true } },
} as const

/** Next N upcoming appointments, any status except cancelled/completed */
export function getNextAppointments(limit = 10) {
  return prisma.appointment.findMany({
    where: {
      scheduledAt: { gte: new Date() },
      status:      { notIn: ["CANCELLED", "COMPLETED"] },
    },
    include:  appointmentInclude,
    orderBy:  { scheduledAt: "asc" },
    take:     limit,
  })
}

/** Filtered appointment list (date + plate + status all optional) */
export function getFilteredAppointments(filters?: {
  date?:   Date
  plate?:  string
  status?: string
}) {
  return prisma.appointment.findMany({
    where: {
      ...(filters?.date && {
        scheduledAt: {
          gte: startOfDay(filters.date),
          lte: endOfDay(filters.date),
        },
      }),
      ...(filters?.plate && {
        vehicle: {
          licensePlate: { contains: filters.plate.toUpperCase() },
        },
      }),
      ...(filters?.status && { status: filters.status as never }),
    },
    include: appointmentInclude,
    orderBy: { scheduledAt: "asc" },
  })
}

/** Count appointments per status (for summary widgets) */
export async function getStatusCounts() {
  const statuses: AppointmentStatus[] = [
    "PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED",
  ]
  const counts = await Promise.all(
    statuses.map((s) => prisma.appointment.count({ where: { status: s as never } }))
  )
  return Object.fromEntries(
    statuses.map((s, i) => [s, counts[i]])
  ) as Record<AppointmentStatus, number>
}

/** All vehicles with optional search by plate, brand, model or owner name */
export function getAdminVehicles(search?: string) {
  const q = search?.trim() || undefined
  return prisma.vehicle.findMany({
    where: q
      ? {
          OR: [
            { licensePlate: { contains: q.toUpperCase() } },
            { brand:        { contains: q } },
            { model:        { contains: q } },
            { user:         { name: { contains: q } } },
          ],
        }
      : undefined,
    include: {
      user:   { select: { id: true, name: true, email: true } },
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/** Full vehicle history for admin view */
export function getVehicleHistory(vehicleId: string) {
  return prisma.vehicle.findUnique({
    where: { id: vehicleId },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      appointments: {
        include: { service: { include: { category: true } } },
        orderBy: { scheduledAt: "desc" },
      },
    },
  })
}

/** All clients with vehicle + appointment counts */
export function getAdminClients(search?: string) {
  const q = search?.trim() || undefined
  return prisma.user.findMany({
    where: {
      role: "CLIENT" as never,
      ...(q && {
        OR: [
          { name:  { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
        ],
      }),
    },
    include: {
      _count: { select: { vehicles: true, appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/** Single client with vehicles and recent appointments */
export function getAdminClient(clientId: string) {
  return prisma.user.findUnique({
    where: { id: clientId },
    include: {
      vehicles: {
        include: { _count: { select: { appointments: true } } },
        orderBy: { createdAt: "desc" },
      },
      appointments: {
        include: {
          service: { include: { category: true } },
          vehicle: true,
        },
        orderBy: { scheduledAt: "desc" },
        take: 30,
      },
    },
  })
}

/** All service categories with all services (including inactive) */
export function getAdminServices() {
  return prisma.serviceCategory.findMany({
    include: {
      services: {
        include: { _count: { select: { appointments: true } } },
        orderBy: { price: "asc" },
      },
    },
    orderBy: { name: "asc" },
  })
}
