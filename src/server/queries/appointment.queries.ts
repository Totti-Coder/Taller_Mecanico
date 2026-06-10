import { prisma } from "@/lib/prisma"
import { startOfDay, endOfDay } from "date-fns"

const appointmentInclude = {
  vehicle: true,
  service: { include: { category: true } },
  client: { select: { id: true, name: true, email: true, phone: true } },
} as const

export function getAppointmentsByClient(clientId: string) {
  return prisma.appointment.findMany({
    where: { clientId },
    include: appointmentInclude,
    orderBy: { scheduledAt: "desc" },
  })
}

export function getUpcomingByClient(clientId: string) {
  return prisma.appointment.findMany({
    where: {
      clientId,
      scheduledAt: { gte: new Date() },
      status: { notIn: ["CANCELLED", "COMPLETED"] },
    },
    include: appointmentInclude,
    orderBy: { scheduledAt: "asc" },
    take: 5,
  })
}

export function getAppointmentsByDate(date: Date) {
  return prisma.appointment.findMany({
    where: {
      scheduledAt: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
    },
    include: appointmentInclude,
    orderBy: { scheduledAt: "asc" },
  })
}

export function getAllAppointments(filters?: {
  status?: string
  date?: Date
}) {
  return prisma.appointment.findMany({
    where: {
      ...(filters?.status && { status: filters.status as never }),
      ...(filters?.date && {
        scheduledAt: {
          gte: startOfDay(filters.date),
          lte: endOfDay(filters.date),
        },
      }),
    },
    include: appointmentInclude,
    orderBy: { scheduledAt: "asc" },
  })
}

export function getBookedSlotsForDate(date: Date) {
  return prisma.appointment.findMany({
    where: {
      scheduledAt: {
        gte: startOfDay(date),
        lte: endOfDay(date),
      },
      status: { notIn: ["CANCELLED"] },
    },
    select: { scheduledAt: true },
  })
}

/**
 * Returns all booked slot ISO strings for a date range,
 * merging authenticated appointments AND confirmed/pending guest appointments.
 * Use this for the client-side DatetimePicker to mark truly-taken slots.
 */
export async function getBookedSlotsRange(from: Date, to: Date): Promise<string[]> {
  const [authRows, guestRows] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        scheduledAt: { gte: from, lte: to },
        status:      { notIn: ["CANCELLED"] },
      },
      select: { scheduledAt: true },
    }),
    prisma.guestAppointment.findMany({
      where: {
        scheduledAt: { gte: from, lte: to },
        status:      { in: ["CONFIRMED", "PENDING_CONFIRMATION"] },
      },
      select: { scheduledAt: true },
    }),
  ])
  return [
    ...authRows.map(r  => r.scheduledAt.toISOString()),
    ...guestRows.map(r => r.scheduledAt.toISOString()),
  ]
}
