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
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
        <input
          type="text"
          placeholder="Buscar por servicio, matrícula…"
          defaultValue={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus:border-white/20 focus:outline-none focus:ring-0"
        />
      </div>

      {/* Status chips */}
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              current === f.value
                ? "bg-primary text-white"
                : "bg-white/[0.06] text-white/50 hover:bg-white/[0.10] hover:text-white/80"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )
}
