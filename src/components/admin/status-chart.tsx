"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"
import type { AppointmentStatus } from "@/types"

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING:     "#facc15",
  CONFIRMED:   "#3b82f6",
  IN_PROGRESS: "#60a5fa",
  COMPLETED:   "#22c55e",
  CANCELLED:   "#f87171",
}

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING:     "Pendiente",
  CONFIRMED:   "Confirmada",
  IN_PROGRESS: "En proceso",
  COMPLETED:   "Completada",
  CANCELLED:   "Cancelada",
}

type Props = { counts: Record<AppointmentStatus, number> }

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-foreground">{payload[0].name}</p>
      <p className="font-black text-foreground">{payload[0].value}</p>
    </div>
  )
}

export function StatusChart({ counts }: Props) {
  const data = (Object.entries(counts) as [AppointmentStatus, number][])
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: STATUS_LABELS[k], value: v, color: STATUS_COLORS[k] }))

  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto h-[160px] w-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-1.5">
        {data.map(d => (
          <div key={d.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ background: d.color }} />
              {d.name}
            </span>
            <span className="font-bold text-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
