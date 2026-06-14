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
  onDayChange?: (day: Date | null) => void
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

export function DatetimePicker({ bookedSlots, onSelect, selected, onDayChange }: Props) {
  const today                     = startOfDay(new Date())
  const [weekStart, setWeekStart] = useState(addDays(today, 1))
  const [activeDay, setActiveDay] = useState<Date | null>(
    selected ? startOfDay(new Date(selected)) : null
  )
  const days                      = getDays(weekStart, 5)

  const displayActiveDay = selected
    ? startOfDay(new Date(selected))
    : activeDay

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
    const preserved = selected ? startOfDay(new Date(selected)) : activeDay
    setActiveDay(preserved)
    onSelect("")
    onDayChange?.(preserved)
  }

  return (
    <div>
      {/* Week navigation */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleWeekChange(-5)}
          disabled={weekStart <= addDays(today, 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-border hover:text-foreground disabled:opacity-25"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium text-muted-foreground">
          {format(days[0], "d MMM", { locale: es })} – {format(days[4], "d MMM yyyy", { locale: es })}
        </span>
        <button
          type="button"
          onClick={() => handleWeekChange(5)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Paso 1 — Elige el día */}
      <div className="mb-4 grid grid-cols-5 gap-2">
        {days.map((day) => {
          const isActive = displayActiveDay ? isSameDay(day, displayActiveDay) : false
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => { setActiveDay(day); onSelect(""); onDayChange?.(day) }}
              className={cn(
                "group flex flex-col items-center rounded-xl border py-3 transition-all",
                isActive
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-card text-foreground/80 hover:border-primary hover:bg-primary hover:text-white"
              )}
            >
              <span className="text-[9px] font-semibold uppercase tracking-widest">
                {format(day, "EEE", { locale: es })}
              </span>
              <span className="text-lg font-black leading-tight">
                {format(day, "d")}
              </span>
              <span className="text-[9px] opacity-70 group-hover:opacity-80">
                {format(day, "MMM", { locale: es })}
              </span>
            </button>
          )
        })}
      </div>

      {/* Paso 2 — Elige la hora */}
      {displayActiveDay ? (
        <div className="space-y-4">
          {[
            { label: "Mañana",  hours: MORNING_HOURS   },
            { label: "Tarde",   hours: AFTERNOON_HOURS },
          ].map(({ label, hours }) => (
            <div key={label}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {label}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {hours.map((time) => {
                  const iso    = toISO(displayActiveDay, time)
                  const booked = isBooked(displayActiveDay, time)
                  const sel    = selected === iso
                  return (
                    <button
                      key={time}
                      type="button"
                      disabled={booked}
                      onClick={() => onSelect(iso)}
                      className={cn(
                        "rounded-xl py-3 text-sm font-semibold transition-all",
                        booked && "cursor-not-allowed bg-muted/30 text-muted-foreground/30",
                        !booked && sel  && "bg-primary text-white border-transparent",
                        !booked && !sel && "border border-border bg-card text-foreground/80 hover:border-primary hover:bg-primary hover:text-white"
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
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-8">
          <p className="text-sm text-muted-foreground/50">Selecciona un día para ver los horarios</p>
        </div>
      )}
    </div>
  )
}
