"use client"

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts"

type Point = { name: string; count: number; category: string }

const COLORS = ["#e31e24", "#f87171", "#fb923c", "#facc15", "#a3e635", "#34d399"]

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-md text-sm max-w-48">
      <p className="font-semibold text-foreground leading-tight">{payload[0].payload.name}</p>
      <p className="text-[11px] text-muted-foreground">{payload[0].payload.category}</p>
      <p className="font-black text-foreground mt-0.5">{payload[0].value} reservas</p>
    </div>
  )
}

export function ServicesChart({ data }: { data: Point[] }) {
  const truncated = data.map(d => ({ ...d, short: d.name.length > 14 ? d.name.slice(0, 13) + "…" : d.name }))

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={truncated} layout="vertical" barSize={18} margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="short"
          width={110}
          tick={{ fontSize: 11, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
        <Bar dataKey="count" radius={[0, 6, 6, 0]}>
          {truncated.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
