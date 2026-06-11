/**
 * Email utility.
 * In development (or without RESEND_API_KEY) the reset link is logged to the console.
 * To enable real sending: npm install resend  →  set RESEND_API_KEY in .env
 */

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  if (process.env.NODE_ENV !== "production" || !process.env.RESEND_API_KEY) {
    console.log(`\n🔑  Reset link for ${to}:\n   ${resetUrl}\n`)
    return
  }

  // Install resend and add RESEND_API_KEY to .env to enable real sending
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { Resend } = require("resend") as any
  const resend = new Resend(process.env.RESEND_API_KEY)

  await resend.emails.send({
    from:    "Vilcon Electromecánica <no-reply@vilcon.es>",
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
