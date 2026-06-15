"use server"

import crypto from "crypto"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { sendPasswordResetEmail } from "@/lib/mail"
import { resetPasswordSchema } from "@/lib/validations/auth"
import type { ActionState } from "@/types"

const TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hour

function sha256(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

/** Step 1 — request a reset link */
type ForgotState = ActionState<{ resetUrl?: string } | undefined>

export async function forgotPasswordAction(
  _prev: ForgotState | undefined,
  formData: FormData
): Promise<ForgotState> {
  const email = (formData.get("email") as string ?? "").trim().toLowerCase()

  // Basic shape check only — never reveal whether the account exists.
  if (!email || !email.includes("@")) {
    return { ok: false, error: "Introduce un email válido." }
  }

  // SECURITY: dev convenience must NEVER trigger in production, regardless of
  // whether RESEND_API_KEY is configured. Previously an OR on the API key
  // leaked the reset URL in the HTTP response when deployed without a mailer.
  const isDev = process.env.NODE_ENV !== "production"

  // Generic response shown for BOTH existing and non-existing accounts.
  // This prevents user-enumeration (OWASP A07).
  const GENERIC_MESSAGE =
    "Si existe una cuenta con ese email, te enviaremos un enlace para restablecer la contraseña. Revisa tu bandeja de entrada y la carpeta de spam."

  const user = await prisma.user.findUnique({
    where:  { email },
    select: { id: true },
  })

  // Only generate a token + send the email when the account actually exists.
  if (user) {
    const token     = crypto.randomBytes(32).toString("hex")
    const tokenHash = sha256(token)
    const expiry    = new Date(Date.now() + TOKEN_TTL_MS)

    await prisma.user.update({
      where: { id: user.id },
      data:  { resetToken: tokenHash, resetTokenExpiry: expiry },
    })

    const base     = process.env.NEXTAUTH_URL ?? "http://localhost:3000"
    const resetUrl = `${base}/reset-password?token=${token}`

    await sendPasswordResetEmail(email, resetUrl)

    // In development ONLY, surface the link in the response for testing.
    if (isDev) {
      return {
        ok:      true,
        data:    { resetUrl },
        message: "Modo desarrollo: no se envió email real. Usa el enlace de abajo para continuar.",
      }
    }
  }

  // Always the same response — no signal about account existence.
  return { ok: true, data: undefined, message: GENERIC_MESSAGE }
}

/** Step 2 — set the new password using the token from the email */
export async function resetPasswordAction(
  _prev: ActionState | undefined,
  formData: FormData
): Promise<ActionState> {
  const token           = (formData.get("token") as string ?? "").trim()
  const newPassword     = formData.get("newPassword")     as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (!token) return { ok: false, error: "Token inválido o expirado." }

  const parsed = resetPasswordSchema.safeParse({ newPassword, confirmPassword })
  if (!parsed.success) {
    return {
      ok:          false,
      error:       "Revisa los campos.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const tokenHash = sha256(token)
  const user = await prisma.user.findFirst({
    where: {
      resetToken:       tokenHash,
      resetTokenExpiry: { gt: new Date() },
    },
    select: { id: true },
  })

  if (!user) return { ok: false, error: "El enlace es inválido o ha expirado. Solicita uno nuevo." }

  const hashed = await bcrypt.hash(parsed.data.newPassword, 12)
  await prisma.user.update({
    where: { id: user.id },
    data:  {
      password:         hashed,
      resetToken:       null,
      resetTokenExpiry: null,
      failedLogins:     0,
      lockedUntil:      null,
    },
  })

  return { ok: true, data: undefined, message: "¡Contraseña actualizada! Ya puedes iniciar sesión." }
}
