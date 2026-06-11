"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { ActionState } from "@/types"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { changePasswordSchema } from "@/lib/validations/auth"

const profileSchema = z.object({
  name:  z.string().min(2, "Mínimo 2 caracteres").trim(),
  phone: z.string().regex(/^[6-9]\d{8}$/, "Teléfono español inválido").optional().or(z.literal("")),
})

async function requireAuth() {
  const session = await auth()
  if (!session?.user?.id) throw new Error("No autorizado")
  return session.user
}

export async function updateProfileAction(
  _prev: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const user = await requireAuth()

  const parsed = profileSchema.safeParse({
    name:  formData.get("name"),
    phone: formData.get("phone"),
  })
  if (!parsed.success) {
    return {
      ok: false,
      error: "Datos inválidos.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data:  { name: parsed.data.name, phone: parsed.data.phone || null },
  })

  revalidatePath("/profile")
  return { ok: true, data: undefined, message: "Perfil actualizado correctamente." }
}

export async function changePasswordAction(
  _prev: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const user = await requireAuth()

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword:     formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  })
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revisa los campos.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } })
  if (!dbUser) return { ok: false, error: "Usuario no encontrado." }

  const valid = await bcrypt.compare(parsed.data.currentPassword, dbUser.password)
  if (!valid) return { ok: false, error: "La contraseña actual es incorrecta." }

  const hashed = await bcrypt.hash(parsed.data.newPassword, 12)
  await prisma.user.update({ where: { id: user.id }, data: { password: hashed } })

  revalidatePath("/profile")
  return { ok: true, data: undefined, message: "Contraseña cambiada correctamente." }
}
