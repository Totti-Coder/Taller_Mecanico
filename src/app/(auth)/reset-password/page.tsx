import type { Metadata } from "next"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"
import { ArrowLeft, KeyRound, ShieldAlert } from "lucide-react"

export const metadata: Metadata = { title: "Nueva contraseña — Vilcon" }

async function validateToken(token: string) {
  if (!token) return false
  const hash = crypto.createHash("sha256").update(token).digest("hex")
  const user = await prisma.user.findFirst({
    where: { resetToken: hash, resetTokenExpiry: { gt: new Date() } },
    select: { id: true },
  })
  return !!user
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token = "" } = await searchParams
  const valid = await validateToken(token)

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-[480px] w-[480px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/8 blur-[100px]" />

      <div className="relative flex w-full max-w-4xl overflow-hidden rounded-3xl border border-border shadow-xl">

        {/* ── LEFT panel (desktop) ──────────────────────────────────────── */}
        <aside className="relative hidden lg:flex lg:w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br from-primary/[0.07] to-primary/[0.03] p-10">
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-primary/10 blur-[70px]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary/[0.06] to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

          <div className="relative z-10">
            <Link
              href="/login"
              className="group mb-10 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2 text-sm font-medium text-foreground/80 backdrop-blur-sm transition-all hover:border-border hover:bg-background hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              Volver al login
            </Link>

            <h2 className="mb-3 text-[1.75rem] font-black leading-tight tracking-tight text-foreground">
              Elige una contraseña<br />que nadie adivine.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Una buena contraseña mezcla mayúsculas, minúsculas, números y símbolos. El indicador de fuerza te guiará.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl border border-border bg-background/60 p-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">Política de seguridad</p>
            {[
              "Mínimo 12 caracteres",
              "Mayúsculas y minúsculas",
              "Al menos un número",
              "Al menos un símbolo (!@#$…)",
            ].map(rule => (
              <div key={rule} className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground">
                <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                {rule}
              </div>
            ))}
          </div>
        </aside>

        {/* ── RIGHT: form panel ──────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col justify-center bg-background px-6 py-10 sm:px-8 lg:px-10">

          <Link
            href="/login"
            className="group mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Volver al login
          </Link>

          {valid ? (
            <>
              <div className="mb-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10">
                  <KeyRound className="h-5 w-5 text-primary" />
                </div>
                <h1 className="text-2xl font-black tracking-tight text-foreground">Nueva contraseña</h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Elige una contraseña segura. Una vez guardada, la anterior dejará de funcionar.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6">
                <ResetPasswordForm token={token} />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10">
                <ShieldAlert className="h-7 w-7 text-red-500" />
              </div>
              <h1 className="mb-2 text-xl font-black text-foreground">Enlace inválido</h1>
              <p className="mb-6 max-w-xs text-sm text-muted-foreground">
                Este enlace ha caducado o ya fue utilizado. Los enlaces son válidos durante 1 hora.
              </p>
              <Link
                href="/forgot-password"
                className="flex h-11 w-full max-w-xs items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Solicitar nuevo enlace
              </Link>
              <Link href="/login" className="mt-3 text-sm text-muted-foreground/60 hover:text-muted-foreground">
                Volver al inicio de sesión
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
