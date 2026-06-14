"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"
import { Search } from "lucide-react"

const FILTERS = [
  { label: "Todas",       value: ""           },
  { label: "Completadas", value: "COMPLETED"  },
  { label: "Canceladas",  value: "CANCELLED"  },
] as const

export function HistoryFilters() {
  const router  = useRouter()
  const params  = useSearchParams()
  const current = params.get("status") ?? ""
  const query   = params.get("q") ?? ""
  const [, startTransition] = useTransition()

  function buildUrl(status: string, q: string) {
    const p = new URLSearchParams()
    if (status) p.set("status", status)
    if (q)      p.set("q", q)
    return p.size ? `/history?${p}` : "/history"
  }

  function setStatus(value: string) {
    startTransition(() => {
      router.replace(buildUrl(value, query), { scroll: false })
    })
  }

  function setQuery(value: string) {
    startTransition(() => {
      router.replace(buildUrl(current, value), { scroll: false })
    })
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/40" />
        <input
          type="text"
          placeholder="Buscar por servicio, matrícula…"
          defaultValue={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-0"
        />
      </div>

      {/* Status chips */}
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              current === f.value
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-foreground hover:border-primary/30 hover:text-primary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )
}
