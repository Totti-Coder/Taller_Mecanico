"use server"

import { prisma }                        from "@/lib/prisma"
import { guestAppointmentSchema }        from "@/lib/validations/guest-appointment"
import {
  sanitizeText,
  sanitizeShort,
  sanitizeEmail,
  sanitizePlate,
}                                        from "@/lib/sanitize"
import { signConfirmationToken }         from "@/lib/token"
import { sendGuestConfirmationEmail }    from "@/lib/mail"
import { audit }                         from "@/lib/audit"
import {
  guestBookingLimit,
  guestBookingEmailLimit,
}                                        from "@/lib/rate-limit"
import { headers }                       from "next/headers"
import type { ActionState }              from "@/types"

// ── Helpers ────────────────────────────────────────────────────────────────

async function getIP(): Promise<string> {
  const h = await headers()
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  )
}

// ── Server action ──────────────────────────────────────────────────────────

/**
 * Creates a guest appointment (no account required).
 *
 * Security measures:
 *   1. Rate-limited per IP (5/15 min) and per email (3/hr).
 *   2. Full Zod validation + sanitization before DB write.
 *   3. Slot conflict check spans BOTH Appointment and GuestAppointment tables
 *      inside a single transaction (prevents double-booking race conditions).
 *   4. Confirmation token signed with HMAC-SHA256; only its hash is stored.
 *   5. Token is generated inside the transaction so it's atomic with the record.
 *   6. Free-text fields sanitized (strip HTML tags, collapse whitespace).
 */
export async function createGuestAppointmentAction(
  _prev: ActionState<{ email: string }> | undefined,
  formData: FormData
): Promise<ActionState<{ email: string }>> {
  const ip = await getIP()

  // ── 1. Rate limiting ────────────────────────────────────────────────────
  const ipCheck = guestBookingLimit(ip)
  if (!ipCheck.allowed) {
    await audit({
      action:    "RATE_LIMITED",
      ipAddress: ip,
      success:   false,
      detail:    { context: "guest_booking_ip" },
    })
    return { ok: false, error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." }
  }

  const rawEmail = String(formData.get("guestEmail") ?? "").toLowerCase().trim()
  if (rawEmail) {
    const emailCheck = guestBookingEmailLimit(rawEmail)
    if (!emailCheck.allowed) {
      await audit({
        action:    "RATE_LIMITED",
        ipAddress: ip,
        success:   false,
        detail:    { context: "guest_booking_email" },
      })
      return { ok: false, error: "Demasiados intentos con este email. Espera antes de volver a intentarlo." }
    }
  }

  // ── 2. Parse + validate ─────────────────────────────────────────────────
  const raw = {
    guestName:    formData.get("guestName"),
    guestEmail:   rawEmail,
    guestPhone:   formData.get("guestPhone") || undefined,
    plate:        formData.get("plate"),
    vehicleBrand: formData.get("vehicleBrand"),
    vehicleModel: formData.get("vehicleModel"),
    vehicleYear:  formData.get("vehicleYear")  || undefined,
    serviceId:    formData.get("serviceId"),
    scheduledAt:  formData.get("scheduledAt"),
    clientNotes:  formData.get("clientNotes") || undefined,
  }

  const parsed = guestAppointmentSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      ok:          false,
      error:       "Datos de reserva inválidos. Revisa los campos marcados.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  // ── 3. Verify service exists and is active ──────────────────────────────
  const service = await prisma.service.findUnique({
    where:  { id: parsed.data.serviceId },
    select: { id: true, name: true, isActive: true },
  })
  if (!service?.isActive) {
    return { ok: false, error: "El servicio seleccionado no está disponible." }
  }

  // ── 4. Sanitize free-text ───────────────────────────────────────────────
  const clean = {
    guestName:    sanitizeShort(parsed.data.guestName),
    guestEmail:   sanitizeEmail(parsed.data.guestEmail),
    guestPhone:   parsed.data.guestPhone ? sanitizeShort(parsed.data.guestPhone, 20) : undefined,
    plate:        sanitizePlate(parsed.data.plate),
    vehicleBrand: sanitizeShort(parsed.data.vehicleBrand),
    vehicleModel: sanitizeShort(parsed.data.vehicleModel),
    vehicleYear:  parsed.data.vehicleYear,
    serviceId:    parsed.data.serviceId,
    scheduledAt:  parsed.data.scheduledAt,
    clientNotes:  parsed.data.clientNotes ? sanitizeText(parsed.data.clientNotes) : undefined,
  }

  // ── 5. Atomic slot check + record creation ──────────────────────────────
  // One transaction guarantees no two requests can book the same slot.
  let finalToken: string

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 5a. Check authenticated appointments
      const authConflict = await tx.appointment.findFirst({
        where: {
          scheduledAt: clean.scheduledAt,
          status:      { notIn: ["CANCELLED"] },
        },
        select: { id: true },
      })
      if (authConflict) return { conflict: true as const }

      // 5b. Check other guest appointments (confirmed OR pending)
      const guestConflict = await tx.guestAppointment.findFirst({
        where: {
          scheduledAt: clean.scheduledAt,
          status:      { in: ["CONFIRMED", "PENDING_CONFIRMATION"] },
        },
        select: { id: true },
      })
      if (guestConflict) return { conflict: true as const }

      // 5c. Create the record (status PENDING_CONFIRMATION, tokenHash null initially)
      const appt = await tx.guestAppointment.create({
        data: {
          guestName:    clean.guestName,
          guestEmail:   clean.guestEmail,
          guestPhone:   clean.guestPhone ?? null,
          plate:        clean.plate,
          vehicleBrand: clean.vehicleBrand,
          vehicleModel: clean.vehicleModel,
          vehicleYear:  clean.vehicleYear  ?? null,
          serviceId:    clean.serviceId,
          scheduledAt:  clean.scheduledAt,
          clientNotes:  clean.clientNotes  ?? null,
          status:       "PENDING_CONFIRMATION",
        },
      })

      // 5d. Sign token with the real UUID (generated by DB)
      const tokenData = signConfirmationToken(appt.id)

      // 5e. Store only the hash; nullify on confirm (one-time use)
      await tx.guestAppointment.update({
        where: { id: appt.id },
        data: {
          tokenHash:      tokenData.hash,
          tokenExpiresAt: tokenData.expiresAt,
        },
      })

      return { conflict: false as const, token: tokenData.token, appointmentId: appt.id }
    })

    if (result.conflict) {
      return { ok: false, error: "Ese horario ya no está disponible. Por favor, elige otro." }
    }

    finalToken = result.token

    await audit({
      action:    "GUEST_APPOINTMENT_CREATE",
      ipAddress: ip,
      resource:  `guest_appointment:${result.appointmentId}`,
      success:   true,
      detail:    {
        serviceId:   clean.serviceId,
        scheduledAt: clean.scheduledAt.toISOString(),
        plate:       clean.plate,
      },
    })
  } catch (err) {
    console.error("[guest-appointment] transaction failed:", err)
    return { ok: false, error: "Error interno al crear la reserva. Inténtalo de nuevo." }
  }

  // Send confirmation email with the token link
  const base       = process.env.NEXTAUTH_URL ?? "http://localhost:3000"
  const confirmUrl = `${base}/reserve/confirm?t=${encodeURIComponent(finalToken)}`

  await sendGuestConfirmationEmail({
    to:          clean.guestEmail,
    guestName:   clean.guestName,
    confirmUrl,
    serviceName: service.name ?? "",
    scheduledAt: clean.scheduledAt,
    plate:       clean.plate,
  })

  return {
    ok:      true,
    data:    { email: clean.guestEmail },
    message: "Solicitud enviada",
  }
}
