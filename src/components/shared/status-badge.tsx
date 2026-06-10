import type { AppointmentStatus } from "@/types"
import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; className: string }> = {
  PENDING:     { label: "Pendiente",   className: "bg-amber-400/10  text-amber-400  border-amber-400/25"  },
  CONFIRMED:   { label: "Confirmada",  className: "bg-green-400/10  text-green-400  border-green-400/25"  },
  IN_PROGRESS: { label: "En proceso",  className: "bg-blue-400/10   text-blue-400   border-blue-400/25"   },
  COMPLETED:   { label: "Completada",  className: "bg-green-400/10  text-green-400  border-green-400/25"  },
  CANCELLED:   { label: "Cancelada",   className: "bg-red-500/10    text-red-400    border-red-500/25"    },
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const config = STATUS_CONFIG[status]
  return (
    <span className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
      config.className
    )}>
      {config.label}
    </span>
  )
}

export { STATUS_CONFIG }
