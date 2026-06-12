import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Clock, ArrowRight } from "lucide-react"
import { WORKSHOP } from "@/lib/constants"
import { NavBar } from "@/components/layout/navbar"
import { BookCtaButton } from "@/components/layout/book-cta-button"
import { ServiceCardsSection } from "@/components/landing/service-cards-section"
import { getServiceCategories } from "@/server/queries/service.queries"

export default async function HomePage() {
  const session = await auth()
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard")
  }

  const categories = await getServiceCategories()

  return (
    <div className="flex min-h-screen flex-col bg-background">

      {/* NAVBAR (client - scroll-aware) */}
      <NavBar />

      {/* HERO */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-20 text-center sm:py-32">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-2xl">
          <h1 className="mb-4 text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl">
            Reserva tu cita online en minutos
          </h1>

          <p className="mb-8 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Cambio de aceite, frenos, neumáticos, revisiones y más.
            Precio cerrado, sin sorpresas.
          </p>

          <BookCtaButton />
        </div>
      </section>

      {/* SERVICES */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-2 text-center text-2xl font-bold text-foreground">Nuestros servicios</h2>
          <p className="mb-10 text-center text-sm text-muted-foreground">
            Precio fijo y garantía de calidad en cada intervención.
          </p>
          <ServiceCardsSection categories={categories} />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t border-white/8 px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-foreground">¿Cómo funciona?</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { n: "01", title: "Elige el servicio",  desc: "Selecciona la intervención que necesitas. Precio fijo desde el primer momento, sin sorpresas." },
              { n: "02", title: "Elige fecha y hora", desc: "Ve los huecos disponibles en tiempo real y reserva el que más te convenga." },
              { n: "03", title: "Ven al taller",      desc: "Tu cita queda guardada. Consulta el historial de tu vehículo cuando quieras." },
            ].map(({ n, title, desc }) => (
              <div key={n} className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-white/[0.07] bg-surface p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_8px_24px_rgba(220,38,38,0.07)]">
                {/* top accent line */}
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="mb-3">
                  <span className="text-5xl font-black text-primary/60 transition-all duration-300 group-hover:text-primary/90 group-hover:drop-shadow-[0_0_16px_rgba(220,38,38,0.5)]">{n}</span>
                </div>
                <h3 className="mb-2 font-bold text-foreground">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="px-4 py-16">
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-white/[0.08] bg-surface px-6 py-12 text-center">
          {/* subtle top accent */}
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
          <Clock className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h2 className="mb-1 text-2xl font-bold text-foreground">{WORKSHOP.schedule.weekdays}</h2>
          <p className="mb-1 text-2xl font-bold text-foreground">{WORKSHOP.schedule.saturday}</p>
          <p className="mb-6 text-xs text-muted-foreground">
            Solicitud media de cita en {WORKSHOP.schedule.avgResponseHours}h
          </p>
          <BookCtaButton />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/8 px-4 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {WORKSHOP.name} · Todos los derechos reservados
        </p>
      </footer>
    </div>
  )
}
