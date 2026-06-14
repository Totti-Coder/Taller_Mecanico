import type { Metadata } from "next"
import Link from "next/link"
import { LoginForm } from "@/components/auth/login-form"
import { AvailabilityWidget } from "@/components/auth/availability-widget"
import { NavBar } from "@/components/layout/navbar"

export const metadata: Metadata = { title: "Iniciar sesión" }

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <NavBar actionLabel="Reservar sin cuenta" actionHref="/reserve" />
      <div className="flex flex-1 items-center justify-center px-4 py-4 lg:py-8">

      {/* Ambient background glow */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-[480px] w-[480px] -translate-x-1/3 translate-y-1/3 rounded-full bg-primary/8 blur-[100px]" />

      <div className="relative flex w-full max-w-4xl overflow-hidden rounded-3xl border border-border shadow-xl">

        {/* ── LEFT: Brand panel (desktop only) ────────────────────────────── */}
        <aside className="relative hidden lg:flex lg:w-[46%] flex-col overflow-hidden bg-background p-10">

          <div className="relative z-10">
            <h2 className="mb-6 text-[1.75rem] font-black leading-tight tracking-tight text-foreground">
              Tu taller de confianza,<br />siempre disponible.
            </h2>
            <AvailabilityWidget />
          </div>

        </aside>

        {/* Divider */}
        <div className="hidden lg:block w-px self-stretch" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.10) 20%, rgba(0,0,0,0.10) 80%, transparent)" }} />

        {/* ── RIGHT: Form panel ────────────────────────────────────────────── */}
        <main className="flex flex-1 flex-col justify-center bg-background px-6 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* Mobile top section */}
          <div className="mb-6 lg:hidden">
            <h2 className="mb-4 text-2xl font-black leading-tight tracking-tight text-foreground">
              Tu taller de confianza,<br />siempre disponible.
            </h2>
            <AvailabilityWidget />
          </div>

          {/* Header */}
          <div className="mb-5">
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Bienvenido de nuevo
            </h1>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <LoginForm />
          </div>

          {/* Footer */}
          <div className="mt-5 space-y-2 text-center">
            <p className="text-sm text-muted-foreground">
              ¿Olvidaste tu contraseña?{" "}
              <Link href="/forgot-password" className="font-bold text-foreground hover:underline">
                Recupérala aquí
              </Link>
            </p>
            <p className="text-sm text-muted-foreground">
              ¿No tienes cuenta?{" "}
              <Link href="/register" className="font-bold text-primary hover:underline">
                Regístrate gratis
              </Link>
            </p>
          </div>
        </main>
      </div>
      </div>
    </div>
  )
}
