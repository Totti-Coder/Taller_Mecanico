import { prisma } from "@/lib/prisma"

export function getServiceCategories() {
  return prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { price: "asc" },
      },
    },
    orderBy: { name: "asc" },
  })
}

export function getServiceById(id: string) {
  return prisma.service.findUnique({
    where: { id },
    include: { category: true },
  })
}
