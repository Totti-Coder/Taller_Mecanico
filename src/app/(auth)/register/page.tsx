import type { Metadata } from "next"
import Link from "next/link"
import { RegisterForm } from "@/components/auth/register-form"
import { NavBar } from "@/components/layout/navbar"
import { WORKSHOP } from "@/lib/constants"
import { CalendarCheck, ShieldCheck, ClipboardList } from "lucide-react"

export const metadata: Metadata = { title: "Crear cuenta" }

const TRUST_SIGNALS = [
  { icon: CalendarCheck, text: "Reserva tu cita en menos de 2 minutos" },
  { icon: ShieldCheck,   text: "Tus datos protegidos y cifrados" },
  { icon: ClipboardList, text: "Historial completo de tu vehículo" },
]

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <NavBar actionLabel="Reservar sin cuenta" actionHref="/reserve" />
      <div className="flex flex-1 items-center justify-center px-4 py-4 lg:py-8">

      {/* Ambient background glow */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-[480px] w-[480px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/8 blur-[100px]" />

      <div className="relative flex w-full max-w-4xl overflow-hidden rounded-3xl border border-border shadow-xl">

        {/* ── LEFT: Brand panel (desktop only) ────────────────────────────── */}
        <aside className="relative hidden lg:flex lg:w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br from-primary/[0.07] to-primary/[0.03] p-10">

          <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-primary/10 blur-[70px]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary/[0.06] to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

          {/* Top */}
          <div className="relative z-10">
            <h2 className="mb-3 text-[1.75rem] font-black leading-tight tracking-tight text-foreground">
              Empieza hoy sin<br />coste alguno.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Crea tu cuenta en segundos y reserva tu primera cita de forma
              rápida, sencilla y sin sorpresas en el precio.
            </p>
          </div>

          {/* Trust signals */}
          <div className="relative z-10 space-y-3">
            {TRUST_SIGNALS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/[0.08]">
                  <Icon className="h-4 w-4 text-primary/80" />
                </div>
                <span className="text-sm text-muted-foreground">{text}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── RIGHT: Form panel ────────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col justify-center bg-background px-6 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* Header */}
          <div className="mb-5">
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Crea tu cuenta
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Empieza a gestionar tus citas en {WORKSHOP.shortName}
            </p>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <RegisterForm />
          </div>

          {/* Trust signals — mobile only */}
          <div className="mt-6 space-y-2.5 lg:hidden">
            {TRUST_SIGNALS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.08]">
                  <Icon className="h-3.5 w-3.5 text-primary/80" />
                </div>
                <span className="text-xs text-muted-foreground">{text}</span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <p className="mt-5 text-center text-sm text-muted-foreground">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Inicia sesión
            </Link>
          </p>
        </main>
      </div>
      </div>
    </div>
  )
}
