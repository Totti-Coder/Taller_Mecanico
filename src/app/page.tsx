import { DM_Sans }             from "next/font/google"
import Link                    from "next/link"
import { auth }                from "@/lib/auth"
import { redirect }            from "next/navigation"
import { getServiceCategories } from "@/server/queries/service.queries"
import { BookCtaButton }       from "@/components/layout/book-cta-button"
import { ServiceCardsSection } from "@/components/landing/service-cards-section"
import { WORKSHOP }            from "@/lib/constants"
import { LandingNavbar }       from "@/components/layout/landing-navbar"
import { HeroNavCards }        from "@/components/landing/hero-nav-cards"
import { Wrench, Cog, Clock } from "lucide-react"
import { LocationSection } from "@/components/landing/location-section"
import { LandingFooter } from "@/components/landing/landing-footer"

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] })

// ── Page ───────────────────────────────────────────────────────────────────

export default async function HomePage() {
  const session = await auth()
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard")
  }

  const categories = await getServiceCategories()

  return (
    <div className={dmSans.className}>

      {/* ── SECCIÓN HERO: fondo claro, 100vh ──────────────────────────────── */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          overflow: "hidden",
        }}
      >
        <LandingNavbar />

        {/* Contenido central */}
        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "20px 20px 0",
          }}
        >
          {/* Hero text — centrado verticalmente */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              maxWidth: "700px",
              width: "100%",
            }}
          >
            {/* Tagline */}
            <p style={{ fontSize: "15px", color: "#888888", fontWeight: 400, marginBottom: "12px" }}>
              {WORKSHOP.tagline}
            </p>

            {/* Título con decoraciones flotantes */}
            <div style={{ position: "relative", display: "inline-block", marginBottom: "14px" }}>

              {/* Wrench — arriba izquierda */}
              <div style={{
                position: "absolute", top: "-18px", left: "-28px",
                animation: "floatSlow 5s ease-in-out 0.3s infinite",
              }}>
                <Wrench style={{ width: "38px", height: "38px", color: "#e31e24", filter: "drop-shadow(0 2px 8px rgba(220,38,38,0.35))" }} />
              </div>

              {/* Cog — abajo derecha */}
              <div style={{
                position: "absolute", bottom: "-14px", right: "16px",
                animation: "floatSlow 4.5s ease-in-out 1s infinite",
              }}>
                <Cog style={{ width: "28px", height: "28px", color: "#786EF1", filter: "drop-shadow(0 2px 6px rgba(120,110,241,0.35))" }} />
              </div>

              <h1 style={{
                fontSize: "clamp(34px, 5vw, 52px)",
                fontWeight: 500,
                letterSpacing: "-1.5px",
                lineHeight: 1.08,
                color: "#0f0f0f",
                margin: 0,
              }}>
                Reserva tu cita<br />online en minutos
              </h1>
            </div>

            {/* Subtexto */}
            <p style={{ fontSize: "14px", color: "#888888", lineHeight: 1.7, maxWidth: "470px", marginBottom: "20px" }}>
              Cambio de aceite, frenos, neumáticos y revisiones. Precio fijo y sin sorpresas.
            </p>

            {/* Nav cards — justo debajo del subtexto */}
            <HeroNavCards />

          </div>
        </main>
      </section>

      {/* ── SECCIÓN SERVICIOS: tema oscuro ────────────────────────────────── */}
      <section id="services" className="bg-background px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-2 text-center text-2xl font-bold text-foreground">Nuestros servicios</h2>
          <p className="mb-10 text-center text-sm text-muted-foreground">
            Precio fijo y garantía de calidad en cada intervención.
          </p>
          <ServiceCardsSection categories={categories} />
        </div>
      </section>

      {/* ── SECCIÓN CÓMO FUNCIONA ─────────────────────────────────────────── */}
      <section id="how" className="border-t border-border bg-background px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-foreground">¿Cómo funciona?</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { n: "01", title: "Elige el servicio",  desc: "Selecciona la intervención que necesitas. Precio fijo desde el primer momento, sin sorpresas." },
              { n: "02", title: "Elige fecha y hora", desc: "Ve los huecos disponibles en tiempo real y reserva el que más te convenga." },
              { n: "03", title: "Ven al taller",      desc: "Tu cita queda guardada. Consulta el historial de tu vehículo cuando quieras." },
            ].map(({ n, title, desc }) => (
              <div key={n} className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_8px_24px_rgba(220,38,38,0.12)]">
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

      {/* ── CTA BANNER ────────────────────────────────────────────────────── */}
      <section className="bg-background px-4 py-16">
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-border bg-card px-6 py-12 text-center">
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

      {/* ── SECCIÓN UBICACIÓN ────────────────────────────────────────────── */}
      <LocationSection />

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <LandingFooter />
    </div>
  )
}
