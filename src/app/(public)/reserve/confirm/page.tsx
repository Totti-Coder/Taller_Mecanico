/**
 * /reserve/confirm?t=<token>
 *
 * Shows appointment details parsed from the token and
 * a "Confirmar cita" button that hits the confirmation API endpoint.
 *
 * Security notes:
 *   • Token is verified server-side before rendering any appointment data.
 *   • DB tokenHash is checked to detect replay after the token has been used.
 *   • No sensitive data is exposed in error states.
 */

import type { Metadata } from "next"
import Link              from "next/link"
import { redirect }      from "next/navigation"
import { prisma }        from "@/lib/prisma"
import { verifyConfirmationToken, hashToken } from "@/lib/token"
import { Wrench, CalendarCheck, Car, Clock, AlertTriangle, CheckCircle2 } from "lucide-react"
import { format }        from "date-fns"
import { es }            from "date-fns/locale"
import { WORKSHOP }      from "@/lib/constants"

export const metadata: Metadata = { title: "Confirmar tu cita" }

// ── Error states ───────────────────────────────────────────────────────────

const ERROR_MESSAGES: Record<string, string> = {
  missing_token:       "No se encontró el enlace de confirmación.",
  invalid_token:       "El enlace es inválido o ya fue utilizado.",
  expired:             "El enlace ha caducado (válido 10 minutos). Solicita una nueva cita.",
  rate_limited:        "Demasiados intentos. Espera un minuto e inténtalo de nuevo.",
  expired_or_invalid:  "El enlace ha caducado o es inválido.",
  server_error:        "Error interno. Por favor inténtalo de nuevo.",
}

function ErrorView({ code }: { code: string }) {
  const msg = ERROR_MESSAGES[code] ?? "Enlace inválido."
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-red-500" />
      <h1 className="mb-2 text-lg font-bold text-foreground">Enlace no válido</h1>
      <p className="mb-6 text-sm text-muted-foreground">{msg}</p>
      <Link href="/reserve"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary/90">
        Solicitar nueva cita
      </Link>
    </div>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; error?: string }>
}) {
  const params = await searchParams

  // Error redirect from the confirm API
  if (params.error) return <ErrorView code={params.error} />

  const rawToken = params.t
  if (!rawToken) return <ErrorView code="missing_token" />

  // Verify HMAC signature + expiry (server-side, before DB hit)
  const payload = verifyConfirmationToken(rawToken)
  if (!payload) return <ErrorView code="invalid_token" />

  // Fetch appointment (verify token hash matches DB record)
  const appt = await prisma.guestAppointment.findUnique({
    where:   { id: payload.sub },
    include: { service: { include: { category: true } } },
  })

  if (!appt) return <ErrorView code="invalid_token" />

  // Token hash mismatch — token was already used or rotated
  const tokenHash = hashToken(rawToken)
  if (appt.tokenHash !== tokenHash) {
    // If already confirmed, redirect to success
    if (appt.status === "CONFIRMED") redirect(`/reserve/confirmed?id=${appt.id}`)
    return <ErrorView code="invalid_token" />
  }

  if (appt.status === "EXPIRED" || appt.status === "CANCELLED") {
    return <ErrorView code="expired" />
  }

  // Already confirmed — idempotent redirect
  if (appt.status === "CONFIRMED") redirect(`/reserve/confirmed?id=${appt.id}`)

  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
              <Wrench className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-bold tracking-tight text-foreground">{WORKSHOP.name}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 py-10">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
            <CalendarCheck className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mb-1 text-xl font-black text-foreground">Confirma tu cita</h1>
          <p className="text-sm text-muted-foreground">
            Revisa los detalles y pulsa el botón para confirmar. El enlace caduca en 10 minutos.
          </p>
        </div>

        {/* Appointment summary */}
        <div className="mb-6 space-y-3 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/15 bg-primary/10">
              <Wrench className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground">{appt.service.name}</p>
              <p className="text-xs text-muted-foreground">{appt.service.category.name} · {appt.service.price.toFixed(2)} €</p>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center gap-2 text-sm text-foreground/70">
            <Clock className="h-4 w-4 text-primary/60 shrink-0" />
            {format(new Date(appt.scheduledAt), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
          </div>

          <div className="flex items-center gap-2 text-sm text-foreground/70">
            <Car className="h-4 w-4 text-primary/60 shrink-0" />
            <span className="font-mono font-semibold text-foreground">{appt.plate}</span>
            <span className="text-muted-foreground/50">·</span>
            <span>{appt.vehicleBrand} {appt.vehicleModel}</span>
          </div>
        </div>

        {/* Confirm button — POST so token stays out of server access logs */}
        <form method="POST" action="/api/reserve/confirm">
          <input type="hidden" name="t" value={rawToken} />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 active:scale-[0.99] cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirmar mi cita
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-muted-foreground/50">
          Si no fuiste tú quien solicitó esta cita, ignora esta página.
        </p>
      </main>
    </div>
  )
}
