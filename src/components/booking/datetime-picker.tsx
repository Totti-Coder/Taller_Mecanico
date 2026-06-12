"use client"

import { useState } from "react"
import { format, addDays, isWeekend, startOfDay, isSameDay } from "date-fns"
import { es } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"

const MORNING_HOURS   = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"]
const AFTERNOON_HOURS = ["16:00", "16:30", "17:00", "17:30"]

type Props = {
  bookedSlots: string[]
  onSelect: (datetime: string) => void
  selected: string | null
}

function getDays(from: Date, count: number): Date[] {
  const days: Date[] = []
  let d = from
  while (days.length < count) {
    if (!isWeekend(d)) days.push(d)
    d = addDays(d, 1)
  }
  return days
}

export function DatetimePicker({ bookedSlots, onSelect, selected }: Props) {
  const today                     = startOfDay(new Date())
  const [weekStart, setWeekStart] = useState(addDays(today, 1))
  const [activeDay, setActiveDay] = useState<Date | null>(null)
  const days                      = getDays(weekStart, 5)

  const toISO = (date: Date, time: string) => {
    const [h, m] = time.split(":").map(Number)
    const dt = new Date(date)
    dt.setHours(h, m, 0, 0)
    return dt.toISOString()
  }

  const isBooked = (date: Date, time: string) =>
    bookedSlots.includes(toISO(date, time))

  function handleWeekChange(delta: number) {
    setWeekStart(addDays(weekStart, delta))
    setActiveDay(null)
  }

  return (
    <div>
      {/* Week navigation */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleWeekChange(-5)}
          disabled={weekStart <= addDays(today, 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 transition-colors hover:border-white/20 hover:text-white disabled:opacity-25"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium text-white/60">
          {format(days[0], "d MMM", { locale: es })} – {format(days[4], "d MMM yyyy", { locale: es })}
        </span>
        <button
          type="button"
          onClick={() => handleWeekChange(5)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 transition-colors hover:border-white/20 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Paso 1 — Elige el día */}
      <div className="mb-4 grid grid-cols-5 gap-2">
        {days.map((day) => {
          const isActive = activeDay ? isSameDay(day, activeDay) : false
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => setActiveDay(day)}
              className={cn(
                "flex flex-col items-center rounded-xl border py-3 transition-all",
                isActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-white/[0.06] bg-white/[0.02] text-white/50 hover:border-white/[0.14] hover:text-white/80"
              )}
            >
              <span className="text-[9px] font-semibold uppercase tracking-widest">
                {format(day, "EEE", { locale: es })}
              </span>
              <span className="text-lg font-black leading-tight">
                {format(day, "d")}
              </span>
              <span className="text-[9px] opacity-50">
                {format(day, "MMM", { locale: es })}
              </span>
            </button>
          )
        })}
      </div>

      {/* Paso 2 — Elige la hora */}
      {activeDay ? (
        <div className="space-y-4">
          {[
            { label: "Mañana",  hours: MORNING_HOURS   },
            { label: "Tarde",   hours: AFTERNOON_HOURS },
          ].map(({ label, hours }) => (
            <div key={label}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                {label}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {hours.map((time) => {
                  const iso    = toISO(activeDay, time)
                  const booked = isBooked(activeDay, time)
                  const sel    = selected === iso
                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={booked}
                      onClick={() => onSelect(iso)}
                      className={cn(
                        "rounded-xl py-3 text-sm font-semibold transition-all",
                        booked && "cursor-not-allowed bg-white/[0.03] text-white/15",
                        !booked && sel  && "bg-primary text-white",
                        !booked && !sel && "border border-white/[0.06] bg-white/[0.02] text-white/50 hover:border-primary/30 hover:bg-primary/[0.07] hover:text-white"
                      )}
                    >
                      {time}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-white/[0.06] py-8">
          <p className="text-sm text-white/25">Selecciona un día para ver los horarios</p>
        </div>
      )}
    </div>
  )
}
