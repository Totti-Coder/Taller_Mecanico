"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { ActionState } from "@/types"
import { revalidatePath } from "next/cache"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== "ADMIN") throw new Error("No autorizado")
}

// Fecha usada para bloqueo manual permanente (distinguible de lockout por brute-force)
const BLOCK_UNTIL = new Date("2099-01-01T00:00:00Z")

export async function blockClientAction(clientId: string): Promise<ActionState> {
  await requireAdmin()
  await prisma.user.update({
    where: { id: clientId },
    data:  { lockedUntil: BLOCK_UNTIL },
  })
  revalidatePath("/admin/clients")
  revalidatePath(`/admin/clients/${clientId}`)
  return { ok: true, data: undefined, message: "Cliente bloqueado." }
}

export async function unblockClientAction(clientId: string): Promise<ActionState> {
  await requireAdmin()
  await prisma.user.update({
    where: { id: clientId },
    data:  { lockedUntil: null, failedLogins: 0 },
  })
  revalidatePath("/admin/clients")
  revalidatePath(`/admin/clients/${clientId}`)
  return { ok: true, data: undefined, message: "Cliente desbloqueado." }
}

export async function deleteClientAction(clientId: string): Promise<ActionState> {
  await requireAdmin()
  // Borrar citas primero (no hay cascade en clientId → Appointment)
  await prisma.appointment.deleteMany({ where: { clientId } })
  // Borrar usuario (las citas de sus vehículos ya se eliminaron, cascade a vehículos OK)
  await prisma.user.delete({ where: { id: clientId } })
  revalidatePath("/admin/clients")
  return { ok: true, data: undefined }
}
