// ── Single source of truth for business constants ─────────────────────────
// Update here and every page/component reflects the change automatically.

export const WORKSHOP = {
  name:      "Vilcon Electromecánica",
  shortName: "Vilcon",
  tagline:   "Tu taller de confianza",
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
