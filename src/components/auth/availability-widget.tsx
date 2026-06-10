import { Suspense } from "react"
import { addDays } from "date-fns"
import { CalendarClock, Zap } from "lucide-react"
import { getBookedSlotsRange } from "@/server/queries/appointment.queries"

// Mirror of datetime-picker.tsx — single source of truth would be constants.ts
const WORK_HOURS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "16:00", "16:30", "17:00", "17:30",
] as const

const SATURDAY_HOURS = WORK_HOURS.filter(h => parseInt(h, 10) < 14)

function dayLabel(date: Date, now: Date): string {
  const midnight = (d: Date) => {
    const c = new Date(d); c.setHours(0, 0, 0, 0); return c.getTime()
  }
  if (midnight(date) === midnight(now)) return "Hoy"
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1)
  if (midnight(date) === midnight(tomorrow)) return "Mañana"
  return ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][date.getDay()]
}

// ── Async inner component — fetches real data ─────────────────────────────────
async function WidgetContent() {
  const now = new Date()
  let bookedSet: Set<string>

  try {
    const slots = await getBookedSlotsRange(now, addDays(now, 14))
    bookedSet = new Set(slots)
  } catch {
    // DB unavailable — show nothing rather than crash
    return null
  }

  // End of the current week (Sunday 23:59:59)
  const endOfWeek = new Date(now)
  endOfWeek.setDate(endOfWeek.getDate() + (7 - endOfWeek.getDay()))
  endOfWeek.setHours(23, 59, 59, 999)

  const next: { label: string; time: string }[] = []
  let weekFree = 0

  const cursor = new Date(now)
  cursor.setHours(0, 0, 0, 0)

  for (let i = 0; i < 14 && (next.length < 3 || cursor <= endOfWeek); i++) {
    const dow = cursor.getDay() // 0 Sun … 6 Sat

    if (dow === 0) { cursor.setDate(cursor.getDate() + 1); continue } // closed Sunday

    const hours = dow === 6 ? SATURDAY_HOURS : WORK_HOURS
    const label = dayLabel(cursor, now)

    for (const time of hours) {
      const [h, m] = time.split(":").map(Number)
      const slot = new Date(cursor)
      slot.setHours(h, m, 0, 0)

      if (slot <= now) continue                    // past slot
      if (bookedSet.has(slot.toISOString())) continue // already booked

      if (next.length < 3) next.push({ label, time })
      if (slot <= endOfWeek) weekFree++
    }

    cursor.setDate(cursor.getDate() + 1)
  }

  if (next.length === 0) return null

  const urgent = weekFree > 0 && weekFree <= 5

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
      {/* Subtle gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.05] to-transparent" />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-3.5 flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-white/45">
            Próximas citas disponibles
          </span>
        </div>

        {/* Slot rows */}
        <div className="space-y-1.5">
          {next.map((s, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.03] px-3 py-2"
            >
              <span className="text-sm text-white/40">{s.label}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-semibold tabular-nums text-white/75">
                  {s.time}
                </span>
                <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                  libre
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.06] pt-3">
          {urgent ? (
            <>
              <Zap className="h-3.5 w-3.5 shrink-0 text-primary/80" />
              <span className="text-xs text-primary/70">
                {weekFree === 1
                  ? "Última plaza disponible esta semana"
                  : `Solo ${weekFree} plazas disponibles esta semana`}
              </span>
            </>
          ) : (
            <>
              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-white/25" />
              <span className="text-xs text-white/30">
                Reserva con antelación para asegurar tu cita
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Skeleton shown while streaming
function WidgetSkeleton() {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
      <div className="mb-3.5 h-2.5 w-40 animate-pulse rounded-full bg-white/[0.07]" />
      <div className="space-y-1.5">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="h-9 animate-pulse rounded-xl bg-white/[0.04]"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

// ── Public export — wraps async content in Suspense for streaming ─────────────
export function AvailabilityWidget() {
  return (
    <Suspense fallback={<WidgetSkeleton />}>
      <WidgetContent />
    </Suspense>
  )
}
