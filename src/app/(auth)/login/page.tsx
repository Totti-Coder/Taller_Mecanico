import type { Metadata } from "next"
import Link from "next/link"
import { LoginForm } from "@/components/auth/login-form"
import { WORKSHOP } from "@/lib/constants"
import { ArrowLeft, CalendarCheck, ShieldCheck, ClipboardList } from "lucide-react"

export const metadata: Metadata = { title: "Iniciar sesión" }

const TRUST_SIGNALS = [
  { icon: CalendarCheck, text: "Reserva tu cita en menos de 2 minutos" },
  { icon: ShieldCheck,   text: "Tus datos protegidos y cifrados" },
  { icon: ClipboardList, text: "Historial completo de tu vehículo" },
]

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-4 lg:py-8">

      {/* Ambient background glow */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-[480px] w-[480px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/8 blur-[100px]" />

      <div className="relative flex w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.07] shadow-[0_32px_80px_rgba(0,0,0,0.6)]">

        {/* ── LEFT: Brand panel (desktop only) ────────────────────────────── */}
        <aside className="relative hidden lg:flex lg:w-[46%] flex-col justify-between overflow-hidden bg-surface p-10">

          <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-primary/10 blur-[70px]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary/[0.06] to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

          {/* Top */}
          <div className="relative z-10">
            <Link
              href="/"
              className="group mb-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/80 backdrop-blur-sm transition-all hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Volver al inicio
            </Link>

            <h2 className="mb-3 text-[1.75rem] font-black leading-tight tracking-tight text-white">
              Tu taller de confianza,<br />siempre disponible.
            </h2>
            <p className="text-sm leading-relaxed text-white/40">
              Gestiona tus citas, revisa el historial de tu vehículo y
              mantén todo bajo control desde cualquier dispositivo.
            </p>
          </div>

          {/* Trust signals */}
          <div className="relative z-10 space-y-3">
            {TRUST_SIGNALS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.08]">
                  <Icon className="h-4 w-4 text-primary/80" />
                </div>
                <span className="text-sm text-white/50">{text}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── RIGHT: Form panel ────────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col justify-center bg-background px-6 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* Back button — mobile only */}
          <Link
            href="/"
            className="group mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/80 transition-all hover:border-white/30 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Volver al inicio
          </Link>

          {/* Header */}
          <div className="mb-5">
            <h1 className="text-2xl font-black tracking-tight text-white">
              Bienvenido de nuevo
            </h1>
            <p className="mt-1 text-sm text-white/40">
              Accede a tu cuenta para gestionar tus citas
            </p>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-white/[0.07] bg-card p-6">
            <LoginForm />
          </div>

          {/* Trust signals — mobile only */}
          <div className="mt-6 space-y-2.5 lg:hidden">
            {TRUST_SIGNALS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.08]">
                  <Icon className="h-3.5 w-3.5 text-primary/80" />
                </div>
                <span className="text-xs text-white/40">{text}</span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-5 space-y-2 text-center">
            <p className="text-sm text-white/40">
              ¿No tienes cuenta?{" "}
              <Link href="/register" className="font-bold text-primary hover:underline">
                Regístrate gratis
              </Link>
            </p>
            <p className="text-sm text-white/30">
              ¿Olvidaste tu contraseña?{" "}
              <Link href="/forgot-password" className="font-bold text-white hover:underline">
                Recupérala aquí
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
