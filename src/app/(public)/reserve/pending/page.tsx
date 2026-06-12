import type { Metadata } from "next"
import Link              from "next/link"
import { Mail, Wrench }  from "lucide-react"
import { WORKSHOP }      from "@/lib/constants"

export const metadata: Metadata = { title: "Revisa tu email" }

export default async function ReservePendingPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>
}) {
  const { email } = await searchParams

  return (
    <div className="flex min-h-screen flex-col bg-background">

      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
              <Wrench className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-bold tracking-tight text-white">{WORKSHOP.name}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 py-16 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
          <Mail className="h-8 w-8 text-primary" />
        </div>

        <h1 className="mb-2 text-2xl font-black text-white">Revisa tu email</h1>
        <p className="mb-1 text-sm text-white/50">
          Te hemos enviado un enlace de confirmación a
        </p>
        {email && (
          <p className="mb-6 text-base font-semibold text-white">{email}</p>
        )}
        <p className="mb-8 text-sm leading-relaxed text-white/40">
          Abre el email y pulsa <strong className="text-white/70">Confirmar mi cita</strong> para
          completar tu reserva. El enlace caduca en <strong className="text-white/70">10 minutos</strong>.
        </p>

        <div className="rounded-2xl border border-white/[0.07] bg-card p-5 text-left text-sm text-white/50 space-y-2">
          <p className="font-semibold text-white/70">¿No ves el email?</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Revisa la carpeta de <strong className="text-white/60">spam o no deseado</strong></li>
            <li>Comprueba que el email introducido es correcto</li>
            <li>Puede tardar hasta 1–2 minutos en llegar</li>
          </ul>
        </div>

        <Link
          href="/reserve"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white/40 transition-colors hover:text-white"
        >
          Solicitar nueva cita
        </Link>
      </main>
    </div>
  )
}
