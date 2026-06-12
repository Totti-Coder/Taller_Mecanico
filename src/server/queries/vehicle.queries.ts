import { prisma } from "@/lib/prisma"

export async function getVehiclesByUser(userId: string) {
  const vehicles = await prisma.vehicle.findMany({
    where: { userId },
    include: {
      _count: { select: { appointments: true } },
      appointments: {
        select: { scheduledAt: true, status: true },
        orderBy: { scheduledAt: "asc" },
      },
    },
  })

  const ACTIVE = new Set(["PENDING", "CONFIRMED", "IN_PROGRESS"])

  return vehicles.sort((a, b) => {
    const activeA = a.appointments.find(ap => ACTIVE.has(ap.status))
    const activeB = b.appointments.find(ap => ACTIVE.has(ap.status))

    // Both have active appointments → soonest first
    if (activeA && activeB) return activeA.scheduledAt.getTime() - activeB.scheduledAt.getTime()

    // Only A has active → A goes first
    if (activeA) return -1
    if (activeB) return 1

    // Neither active → most recent closed appointment first
    const lastA = a.appointments.at(-1)
    const lastB = b.appointments.at(-1)

    if (lastA && lastB) return lastB.scheduledAt.getTime() - lastA.scheduledAt.getTime()
    if (lastA) return -1
    if (lastB) return 1

    // No appointments → order by creation date
    return b.createdAt.getTime() - a.createdAt.getTime()
  })
}

export function getVehicleById(id: string, userId: string) {
  return prisma.vehicle.findFirst({
    where: { id, userId },
  })
}

export function getVehicleWithHistory(id: string, userId: string) {
  return prisma.vehicle.findFirst({
    where: { id, userId },
    include: {
      appointments: {
        include: { service: { include: { category: true } } },
        orderBy: { scheduledAt: "desc" },
      },
    },
  })
}
