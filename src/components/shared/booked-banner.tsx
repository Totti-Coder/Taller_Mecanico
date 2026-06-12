"use client"

import { useEffect, useState } from "react"
import { CheckCircle2 } from "lucide-react"

export function BookedBanner({ shopName }: { shopName: string }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 5000)
    return () => clearTimeout(t)
  }, [])

  if (!visible) return null

  return (
    <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-500/25 bg-green-500/[0.08] p-3 text-sm font-medium text-green-400">
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      ¡Cita reservada! Te esperamos en {shopName}.
    </div>
  )
}
