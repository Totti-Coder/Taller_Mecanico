"use client"

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart,
} from "recharts"

type Point = { week: string; count: number }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-md text-sm">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-black text-foreground">{payload[0].value} cita{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  )
}

export function WeeklyChart({ data }: { data: Point[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#e31e24" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#e31e24" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        <XAxis
          dataKey="week"
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9ca3af" }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#e31e24", strokeWidth: 1, strokeDasharray: "4 4" }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#e31e24"
          strokeWidth={2}
          fill="url(#weekGrad)"
          dot={{ fill: "#e31e24", r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#e31e24", strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
