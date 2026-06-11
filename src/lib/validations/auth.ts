import { z } from "zod"

/**
 * Password policy — NIST 800-63B + ISO 27001 A.9.4.3
 *
 * Requirements:
 *  • Minimum 12 characters (NIST recommends 8, we apply stricter standard)
 *  • Maximum 128 characters (prevent DoS via bcrypt on huge strings)
 *  • At least 1 uppercase letter
 *  • At least 1 lowercase letter
 *  • At least 1 digit
 *  • At least 1 special character
 *  • Block trivially guessable passwords
 */
const BLOCKED_PASSWORDS = new Set([
  "password123!", "Password123!", "Qwerty123!", "Admin1234!",
  "Welcome123!", "Taller123!", "Vilcon123!", "123456789Aa!",
  "Abcd1234!", "P@ssword1", "P@ssw0rd!", "Contraseña1!",
])

const passwordSchema = z
  .string()
  .min(12,  "Mínimo 12 caracteres")
  .max(128, "Máximo 128 caracteres")
  .regex(/[A-Z]/,            "Debe contener al menos una mayúscula")
  .regex(/[a-z]/,            "Debe contener al menos una minúscula")
  .regex(/[0-9]/,            "Debe contener al menos un número")
  .regex(/[^A-Za-z0-9]/,    "Debe contener al menos un carácter especial (!@#$…)")
  .refine(
    (p) => !BLOCKED_PASSWORDS.has(p),
    "Esta contraseña es demasiado común. Elige una más segura."
  )

export const loginSchema = z.object({
  email:    z.string().email("Email inválido").trim().toLowerCase().max(254),
  password: z.string().min(1, "La contraseña es obligatoria").max(128),
})

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2,   "El nombre debe tener al menos 2 caracteres")
      .max(100, "Máximo 100 caracteres")
      .trim(),
    email: z.string().email("Email inválido").trim().toLowerCase().max(254),
    phone: z
      .string()
      .regex(/^[6-9]\d{8}$/, "Teléfono español inválido (9 dígitos, empieza por 6-9)")
      .optional()
      .or(z.literal("")),
    password:        passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path:    ["confirmPassword"],
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword:     passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path:    ["confirmPassword"],
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "La nueva contraseña debe ser diferente a la actual",
    path:    ["newPassword"],
  })

// Used in reset-password (no currentPassword field)
export const resetPasswordSchema = z
  .object({
    newPassword:     passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path:    ["confirmPassword"],
  })

export type LoginInput          = z.infer<typeof loginSchema>
export type RegisterInput       = z.infer<typeof registerSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type ResetPasswordInput  = z.infer<typeof resetPasswordSchema>
