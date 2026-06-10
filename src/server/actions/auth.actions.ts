"use server"

import { signIn, signOut } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { registerSchema } from "@/lib/validations/auth"
import { sanitizeShort, sanitizeEmail } from "@/lib/sanitize"
import { audit } from "@/lib/audit"
import type { ActionState } from "@/types"
import bcrypt from "bcryptjs"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"

async function getIP(): Promise<string> {
  const h = await headers()
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  )
}

async function getUserAgent(): Promise<string | undefined> {
  const h = await headers()
  return h.get("user-agent") ?? undefined
}

// ── LOGIN ─────────────────────────────────────────────────────────────────────
export async function loginAction(
  _prev: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const ip        = await getIP()
  const userAgent = await getUserAgent()

  // Consultamos el rol antes de hacer signIn para saber a dónde redirigir
  const email = (formData.get("email") as string ?? "").trim().toLowerCase()
  const userRecord = await prisma.user.findUnique({
    where:  { email },
    select: { role: true },
  })
  const redirectTo = userRecord?.role === "ADMIN" ? "/admin" : "/dashboard"

  try {
    /**
     * NextAuth v5 — patrón correcto para Server Actions:
     * - Usar `redirectTo` en lugar de `redirect: false`
     * - RELANZAR errores que NO sean AuthError (el redirect exitoso
     *   viaja como NEXT_REDIRECT y debe propagarse a Next.js)
     */
    await signIn("credentials", {
      email:    formData.get("email"),
      password: formData.get("password"),
      redirectTo,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      await audit({
        action:    "LOGIN_FAILURE",
        ipAddress: ip,
        userAgent,
        success:   false,
        detail:    { reason: error.type },
      })
      return { ok: false, error: "Email o contraseña incorrectos.", submitted: { email } }
    }

    // Relanzar NEXT_REDIRECT (login exitoso) y cualquier otro error real
    throw error
  }

  // Este punto no debería alcanzarse nunca (signIn exitoso siempre redirige)
  return { ok: false, error: "Error inesperado." }
}

// ── REGISTER ──────────────────────────────────────────────────────────────────
export async function registerAction(
  _prev: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const ip        = await getIP()
  const userAgent = await getUserAgent()

  const raw = {
    name:            formData.get("name"),
    email:           formData.get("email"),
    phone:           formData.get("phone"),
    password:        formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  }

  const parsed = registerSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok:          false,
      error:       "Revisa los campos del formulario.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const { name, email, phone, password } = parsed.data
  const safeName  = sanitizeShort(name, 100)
  const safeEmail = sanitizeEmail(email)

  const existing = await prisma.user.findUnique({ where: { email: safeEmail } })
  if (existing) {
    await audit({ action: "REGISTER", ipAddress: ip, success: false, detail: { reason: "duplicate_email" } })
    // Mensaje genérico — no revelar si el email ya existe
    return {
      ok:    false,
      error: "No ha sido posible completar el registro. Comprueba los datos e inténtalo de nuevo.",
    }
  }

  const hashed = await bcrypt.hash(password, 12)

  const newUser = await prisma.user.create({
    data: {
      name:     safeName,
      email:    safeEmail,
      phone:    phone || null,
      password: hashed,
    },
  })

  await audit({
    action:   "REGISTER",
    userId:   newUser.id,
    ipAddress: ip,
    userAgent,
    success:  true,
  })

  // Auto-login tras registro — mismo patrón: relanzar NEXT_REDIRECT
  try {
    await signIn("credentials", {
      email:      safeEmail,
      password,
      redirectTo: "/dashboard",
    })
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login")
    }
    throw error
  }

  return { ok: false, error: "Error inesperado." }
}

// ── LOGOUT ────────────────────────────────────────────────────────────────────
export async function logoutAction() {
  await signOut({ redirectTo: "/" })
}
