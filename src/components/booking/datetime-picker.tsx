"use client"

import { useState } from "react"
import { format, addDays, isWeekend, startOfDay } from "date-fns"
import { es } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"

const WORK_HOURS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "16:00", "16:30", "17:00", "17:30",
]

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
  const today     = startOfDay(new Date())
  const [weekStart, setWeekStart] = useState(addDays(today, 1))
  const days      = getDays(weekStart, 5)

  const isBooked = (date: Date, time: string) => {
    const [h, m] = time.split(":").map(Number)
    const dt = new Date(date)
    dt.setHours(h, m, 0, 0)
    return bookedSlots.includes(dt.toISOString())
  }

  const toISO = (date: Date, time: string) => {
    const [h, m] = time.split(":").map(Number)
    const dt = new Date(date)
    dt.setHours(h, m, 0, 0)
    return dt.toISOString()
  }

  return (
    <div>
      {/* Week navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setWeekStart(addDays(weekStart, -5))}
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
          onClick={() => setWeekStart(addDays(weekStart, 5))}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 transition-colors hover:border-white/20 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Day columns */}
      <div className="grid grid-cols-5 gap-1.5">
        {days.map((day) => (
          <div key={day.toISOString()}>
            <div className="mb-2 text-center">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-white/30">
                {format(day, "EEE", { locale: es })}
              </p>
              <p className="text-sm font-bold text-white/70">
                {format(day, "d")}
              </p>
            </div>
            <div className="space-y-1">
              {WORK_HOURS.map((time) => {
                const iso    = toISO(day, time)
                const booked = isBooked(day, time)
                const sel    = selected === iso
                return (
                  <button
                    key={time}
                    type="button"
                    disabled={booked}
                    onClick={() => onSelect(iso)}
                    className={cn(
                      "w-full rounded-md py-1.5 text-[10px] font-semibold transition-all",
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
    </div>
  )
}
