"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { HistoryList } from "@/components/shared/history-list"
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react"

type Appt = {
  id: string
  scheduledAt: Date | string
  adminNotes?: string | null
  service: {
    name: string
    price: number
    durationMin: number
    category: { name: string }
  }
  vehicle: { licensePlate: string }
  status: string
}

const INITIAL_COUNT = 4
const PAGE_SIZE     = 5

export function HistoryColumn({ appointments }: { appointments: Appt[] }) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT)
  const topRef = useRef<HTMLDivElement>(null)

  const visible   = appointments.slice(0, visibleCount)
  const remaining = appointments.length - visibleCount
  const hasMore   = remaining > 0
  const expanded  = visibleCount > INITIAL_COUNT

  function loadMore() {
    setVisibleCount((c) => c + PAGE_SIZE)
  }

  function showLess() {
    setVisibleCount(INITIAL_COUNT)
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div ref={topRef} className="flex flex-col md:sticky md:top-8 md:max-h-[70vh]">
      <p className="mb-2 shrink-0 text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
        Historial
      </p>

      {appointments.length > 0 && (
        <Link
          href="/history"
          className="group mb-4 flex w-full items-center justify-between rounded-xl border border-border bg-muted/50 px-4 py-3 transition-colors hover:border-border hover:bg-muted"
        >
          <span className="text-sm font-semibold text-foreground/70 transition-colors group-hover:text-foreground">
            Ver todo el historial
          </span>
          <ArrowRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground/70" />
        </Link>
      )}

      <div className="[&::-webkit-scrollbar]:hidden [scrollbar-width:none] md:flex-1 md:overflow-y-auto">
        <HistoryList appointments={visible} />

        {hasMore && (
          <button
            onClick={loadMore}
            className="group mt-3 flex w-full items-center justify-between rounded-xl border border-border bg-muted/20 px-4 py-3 transition-colors hover:border-border hover:bg-muted/40"
          >
            <span className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground/70">
              Ver {Math.min(remaining, PAGE_SIZE)} más
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground" />
          </button>
        )}

        {!hasMore && expanded && (
          <button
            onClick={showLess}
            className="group mt-3 flex w-full items-center justify-between rounded-xl border border-border bg-muted/20 px-4 py-3 transition-colors hover:border-border hover:bg-muted/40"
          >
            <span className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground/70">
              Ver menos
            </span>
            <ChevronUp className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-muted-foreground" />
          </button>
        )}

      </div>
    </div>
  )
}
