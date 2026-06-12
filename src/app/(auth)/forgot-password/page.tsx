import type { Metadata } from "next"
import Link from "next/link"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"
import { ArrowLeft, ShieldCheck, Clock, Lock } from "lucide-react"

export const metadata: Metadata = { title: "Recuperar contraseña — Vilcon" }

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">

      {/* Ambient glow */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-[480px] w-[480px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/8 blur-[100px]" />
      <div className="pointer-events-none fixed right-0 top-0 h-96 w-96 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative flex w-full max-w-4xl overflow-hidden rounded-3xl border border-border shadow-xl">

        {/* ── LEFT: info panel (desktop) ─────────────────────────────────── */}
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
              ¿Olvidaste tu<br />contraseña?
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Sin problema. Introduce tu email y te enviamos un enlace seguro para restablecerla en menos de un minuto.
            </p>
          </div>

          <div className="relative z-10 space-y-3">
            {[
              { icon: ShieldCheck, text: "Enlace de un solo uso" },
              { icon: Clock,       text: "Caduca en 1 hora"      },
              { icon: Lock,        text: "Cifrado extremo a extremo" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-4 py-3">
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">{text}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── RIGHT: form panel ──────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col justify-center bg-background px-6 py-10 sm:px-8 lg:px-10">

          {/* Mobile back link */}
          <Link
            href="/login"
            className="group mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Volver al login
          </Link>

          <div className="mb-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">Recupera tu acceso</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Te enviaremos un enlace para restablecer tu contraseña.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <ForgotPasswordForm />
          </div>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            ¿Ya la recuerdas?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Inicia sesión
            </Link>
          </p>
        </main>
      </div>
    </div>
  )
}
