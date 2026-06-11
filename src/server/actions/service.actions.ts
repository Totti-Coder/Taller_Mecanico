"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { ActionState } from "@/types"
import { z } from "zod"
import { revalidatePath } from "next/cache"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== "ADMIN") throw new Error("No autorizado")
  return session.user
}

const serviceSchema = z.object({
  name:        z.string().min(2, "Mínimo 2 caracteres").max(100).trim(),
  description: z.string().min(5, "Mínimo 5 caracteres").max(500).trim(),
  price:       z.coerce.number().positive("El precio debe ser positivo"),
  durationMin: z.coerce.number().int().min(5, "Mínimo 5 minutos").max(480),
  categoryId:  z.string().min(1, "Categoría requerida"),
})

export async function createServiceAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin()

  const parsed = serviceSchema.safeParse({
    name:        formData.get("name"),
    description: formData.get("description"),
    price:       formData.get("price"),
    durationMin: formData.get("durationMin"),
    categoryId:  formData.get("categoryId"),
  })
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  await prisma.service.create({ data: { ...parsed.data, isActive: true } })
  revalidatePath("/admin/services")
  return { ok: true, data: undefined, message: "Servicio creado correctamente." }
}

export async function updateServiceAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin()

  const id = formData.get("id") as string
  if (!id) return { ok: false, error: "ID requerido." }

  const parsed = serviceSchema.safeParse({
    name:        formData.get("name"),
    description: formData.get("description"),
    price:       formData.get("price"),
    durationMin: formData.get("durationMin"),
    categoryId:  formData.get("categoryId"),
  })
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  await prisma.service.update({ where: { id }, data: parsed.data })
  revalidatePath("/admin/services")
  return { ok: true, data: undefined, message: "Guardado." }
}

export async function toggleServiceActiveAction(id: string): Promise<ActionState> {
  await requireAdmin()
  const service = await prisma.service.findUnique({ where: { id }, select: { isActive: true } })
  if (!service) return { ok: false, error: "Servicio no encontrado." }
  await prisma.service.update({ where: { id }, data: { isActive: !service.isActive } })
  revalidatePath("/admin/services")
  return { ok: true, data: undefined }
}

export async function deleteServiceAction(id: string): Promise<ActionState> {
  await requireAdmin()
  const count = await prisma.appointment.count({ where: { serviceId: id } })
  if (count > 0) {
    return { ok: false, error: `No se puede eliminar: tiene ${count} cita${count !== 1 ? "s" : ""} asociada${count !== 1 ? "s" : ""}.` }
  }
  await prisma.service.delete({ where: { id } })
  revalidatePath("/admin/services")
  return { ok: true, data: undefined }
}

const categorySchema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres").max(50).trim(),
  icon: z.string().min(1, "Icono requerido").trim(),
})

export async function createCategoryAction(
  _prev: ActionState | undefined,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin()

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    icon: formData.get("icon"),
  })
  if (!parsed.success) {
    return { ok: false, error: "Revisa los campos.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  try {
    await prisma.serviceCategory.create({ data: parsed.data })
  } catch {
    return { ok: false, error: "Ya existe una categoría con ese nombre." }
  }

  revalidatePath("/admin/services")
  return { ok: true, data: undefined, message: "Categoría creada." }
}
