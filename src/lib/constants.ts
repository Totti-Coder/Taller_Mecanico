// ── Single source of truth for business constants ─────────────────────────
// Update here and every page/component reflects the change automatically.

export const WORKSHOP = {
  name:      "Vilcon Electromecánica",
  shortName: "Vilcon",
  tagline:   "Tu taller de confianza",
  address: {
    street:   "Calle, Luis Adaro Ruíz Falcó",
    city:     "33203 Gijón, Asturias",
    full:     "Calle, Luis Adaro Ruíz Falcó, 33203 Gijón, Asturias",
    mapsQuery: "Calle+Luis+Adaro+Ruiz+Falco+33203+Gijon+Asturias",
    mapsUrl:  "https://www.google.com/maps?q=43.5367,-5.6726",
  },
  phone: "985 36 00 64",
  schedule: {
    weekdays: "L–V: 9:00 – 18:00",
    saturday: "Sáb: 9:00 – 14:00",
    sunday:   "Cerrado",
    avgResponseHours: 24,
  },
  /** Working hours for server-side open/closed calculation */
  hours: {
    open:  9,
    close: 18,
    satClose: 14,
  },
} as const
