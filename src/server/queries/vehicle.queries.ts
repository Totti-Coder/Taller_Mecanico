import { prisma } from "@/lib/prisma"

export function getVehiclesByUser(userId: string) {
  return prisma.vehicle.findMany({
    where: { userId },
    include: { _count: { select: { appointments: true } } },
    orderBy: { createdAt: "desc" },
  })
}

export function getVehicleById(id: string, userId: string) {
  return prisma.vehicle.findFirst({
    where: { id, userId },
  })
}
