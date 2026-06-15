import Link from "next/link"
import { MapPin, Phone, Navigation } from "lucide-react"
import { WORKSHOP } from "@/lib/constants"

// OpenStreetMap embed — gratis, sin API key y frameable (Google bloquea output=embed).
// Coords exactas del pin de Google de VILCON ELECTROMECÁNICA (43.5258142, -5.7155616).
// El botón "Cómo llegar" abre el pin exacto en Google Maps.
const EMBED_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=-5.7275%2C43.5198%2C-5.7035%2C43.5318&layer=mapnik&marker=43.5258142%2C-5.7155616"

export function LocationSection() {
  return (
    <section className="border-t border-border bg-muted/30 px-4 py-16">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Ubicación</p>
          <h2 className="text-2xl font-bold text-foreground">Encuéntranos</h2>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="grid md:grid-cols-[1fr_340px]">

            {/* Map */}
            <div className="relative min-h-[280px] md:min-h-[420px]">
              <iframe
                src={EMBED_URL}
                className="absolute inset-0 h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación del taller"
              />
              {/* fade-right into info panel */}
              <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-r from-transparent to-card md:block" />
            </div>

            {/* Info panel */}
            <div className="flex flex-col justify-between gap-5 border-t border-border p-6 md:border-l md:border-t-0">

              {/* Address */}
              <div className="flex gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Dirección</p>
                  <p className="font-semibold text-foreground leading-snug">{WORKSHOP.address.street}</p>
                  <p className="text-sm text-muted-foreground">{WORKSHOP.address.city}</p>
                </div>
              </div>

              <div className="h-px bg-border" />

              {/* Phone */}
              <div className="flex gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">Teléfono</p>
                  <a
                    href={`tel:${WORKSHOP.phone.replace(/\s/g, "")}`}
                    className="font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {WORKSHOP.phone}
                  </a>
                </div>
              </div>

              <div className="h-px bg-border" />

              {/* CTAs */}
              <div className="space-y-2">
                <Link
                  href={WORKSHOP.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-primary/90 hover:shadow-[0_4px_16px_rgba(220,38,38,0.3)] active:scale-[0.99]"
                >
                  <Navigation className="h-4 w-4" />
                  Cómo llegar
                </Link>
                <a
                  href={`tel:${WORKSHOP.phone.replace(/\s/g, "")}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                >
                  <Phone className="h-4 w-4" />
                  Llamar ahora
                </a>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}
