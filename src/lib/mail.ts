/**
 * Email utility — uses Resend when RESEND_API_KEY is set, otherwise logs to console.
 * To enable real sending: set RESEND_API_KEY in .env (and verify your domain in resend.com)
 */

import { Resend } from "resend"
import { escapeHtml } from "@/lib/sanitize"

const FROM = "Vilcon Electromecánica <no-reply@vilcon.es>"

function getResend() {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

// ── Password reset ─────────────────────────────────────────────────────────

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const resend = getResend()
  if (!resend) {
    console.log(`\n🔑  Reset link for ${to}:\n   ${resetUrl}\n`)
    return
  }

  await resend.emails.send({
    from:    FROM,
    to,
    subject: "Restablece tu contraseña — Vilcon",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#0a0a0a;color:#fff;border-radius:16px;">
        <h1 style="font-size:20px;font-weight:900;margin-bottom:8px;">Restablecer contraseña</h1>
        <p style="color:#aaa;margin-bottom:24px;">Recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
        <a href="${resetUrl}"
           style="display:inline-block;background:#dc2626;color:#fff;padding:12px 24px;border-radius:10px;font-weight:700;text-decoration:none;">
          Cambiar contraseña
        </a>
        <p style="color:#666;font-size:13px;margin-top:24px;">
          Este enlace caduca en 1 hora. Si no solicitaste el cambio, ignora este email.
        </p>
      </div>
    `,
  })
}

// ── Guest booking confirmation ─────────────────────────────────────────────

type GuestConfirmEmailData = {
  to:          string
  guestName:   string
  confirmUrl:  string
  serviceName: string
  scheduledAt: Date
  plate:       string
}

export async function sendGuestConfirmationEmail(data: GuestConfirmEmailData) {
  const { to, confirmUrl, scheduledAt } = data
  // Escape all user/DB-controlled values before interpolating into email HTML
  // to prevent HTML/content injection in the message body.
  const guestName   = escapeHtml(data.guestName)
  const serviceName = escapeHtml(data.serviceName)
  const plate       = escapeHtml(data.plate)

  const dateStr = scheduledAt.toLocaleDateString("es-ES", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  })
  const timeStr = scheduledAt.toLocaleTimeString("es-ES", {
    hour: "2-digit", minute: "2-digit",
  })

  const resend = getResend()
  if (!resend) {
    console.log(`\n📅  Guest confirmation link for ${to}:\n   ${confirmUrl}\n`)
    return
  }

  await resend.emails.send({
    from:    FROM,
    to,
    subject: `Confirma tu cita — ${serviceName} · ${dateStr}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#0a0a0a;color:#fff;border-radius:16px;">
        <div style="margin-bottom:24px;">
          <span style="background:#dc2626;color:#fff;padding:6px 12px;border-radius:8px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;">
            Vilcon Electromecánica
          </span>
        </div>

        <h1 style="font-size:22px;font-weight:900;margin:0 0 8px;">Confirma tu cita</h1>
        <p style="color:#aaa;margin:0 0 28px;">Hola, ${guestName}. Tienes una solicitud de cita pendiente de confirmación.</p>

        <div style="background:#111;border:1px solid #222;border-radius:12px;padding:20px;margin-bottom:28px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="color:#666;font-size:13px;padding:6px 0;">Servicio</td>
              <td style="color:#fff;font-size:13px;font-weight:600;text-align:right;">${serviceName}</td>
            </tr>
            <tr>
              <td style="color:#666;font-size:13px;padding:6px 0;">Fecha</td>
              <td style="color:#fff;font-size:13px;font-weight:600;text-align:right;">${dateStr}</td>
            </tr>
            <tr>
              <td style="color:#666;font-size:13px;padding:6px 0;">Hora</td>
              <td style="color:#fff;font-size:13px;font-weight:600;text-align:right;">${timeStr}</td>
            </tr>
            <tr>
              <td style="color:#666;font-size:13px;padding:6px 0;">Matrícula</td>
              <td style="color:#fff;font-size:13px;font-weight:600;font-family:monospace;text-align:right;">${plate}</td>
            </tr>
          </table>
        </div>

        <a href="${confirmUrl}"
           style="display:block;background:#dc2626;color:#fff;padding:14px 24px;border-radius:10px;font-weight:700;text-decoration:none;text-align:center;font-size:15px;">
          Confirmar mi cita
        </a>

        <p style="color:#555;font-size:12px;margin-top:20px;text-align:center;">
          Este enlace caduca en 10 minutos. Si no solicitaste esta cita, ignora este email.
        </p>
      </div>
    `,
  })
}
