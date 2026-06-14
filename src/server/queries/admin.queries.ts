import { prisma } from "@/lib/prisma"
import { startOfDay, endOfDay, startOfMonth, startOfWeek, subMonths, subWeeks, format } from "date-fns"
import { es } from "date-fns/locale"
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

/** KPI stats for the admin dashboard */
export async function getAdminStats() {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const todayStart = startOfDay(now)
  const todayEnd   = endOfDay(now)

  const [
    totalClients,
    totalVehicles,
    allCompletedWithPrice,
    monthCompletedWithPrice,
    todayCount,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CLIENT" as never } }),
    prisma.vehicle.count(),
    prisma.appointment.findMany({
      where:  { status: "COMPLETED" },
      select: { service: { select: { price: true } } },
    }),
    prisma.appointment.findMany({
      where:  { status: "COMPLETED", scheduledAt: { gte: monthStart } },
      select: { service: { select: { price: true } } },
    }),
    prisma.appointment.count({
      where: { scheduledAt: { gte: todayStart, lte: todayEnd } },
    }),
  ])

  return {
    totalClients,
    totalVehicles,
    totalRevenue:       allCompletedWithPrice.reduce((s, a) => s + a.service.price, 0),
    thisMonthRevenue:   monthCompletedWithPrice.reduce((s, a) => s + a.service.price, 0),
    completedCount:     allCompletedWithPrice.length,
    todayAppointments:  todayCount,
  }
}

/** Monthly revenue for last N months (completed appointments) */
export async function getMonthlyRevenue(months = 6) {
  const start = startOfMonth(subMonths(new Date(), months - 1))
  const appointments = await prisma.appointment.findMany({
    where:   { status: "COMPLETED", scheduledAt: { gte: start } },
    select:  { scheduledAt: true, service: { select: { price: true } } },
    orderBy: { scheduledAt: "asc" },
  })
  const map = new Map<string, number>()
  for (const a of appointments) {
    const key = format(new Date(a.scheduledAt), "yyyy-MM")
    map.set(key, (map.get(key) ?? 0) + a.service.price)
  }
  return Array.from({ length: months }, (_, i) => {
    const d   = subMonths(new Date(), months - 1 - i)
    const key = format(d, "yyyy-MM")
    return { month: format(d, "MMM", { locale: es }), revenue: Math.round((map.get(key) ?? 0) * 100) / 100 }
  })
}

/** Weekly appointment counts for last N weeks */
export async function getWeeklyAppointments(weeks = 8) {
  const start = startOfWeek(subWeeks(new Date(), weeks - 1), { weekStartsOn: 1 })
  const appointments = await prisma.appointment.findMany({
    where:   { scheduledAt: { gte: start }, status: { not: "CANCELLED" } },
    select:  { scheduledAt: true },
    orderBy: { scheduledAt: "asc" },
  })
  const map = new Map<string, number>()
  for (const a of appointments) {
    const wStart = startOfWeek(new Date(a.scheduledAt), { weekStartsOn: 1 })
    const key    = format(wStart, "yyyy-MM-dd")
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return Array.from({ length: weeks }, (_, i) => {
    const d   = startOfWeek(subWeeks(new Date(), weeks - 1 - i), { weekStartsOn: 1 })
    const key = format(d, "yyyy-MM-dd")
    return { week: format(d, "d MMM", { locale: es }), count: map.get(key) ?? 0 }
  })
}

/** Top N services by appointment count */
export async function getTopServices(limit = 6) {
  const services = await prisma.service.findMany({
    include: { _count: { select: { appointments: true } }, category: { select: { name: true } } },
    orderBy: { appointments: { _count: "desc" } },
    take: limit,
  })
  return services.map(s => ({ name: s.name, count: s._count.appointments, category: s.category.name }))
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
