import type { AppointmentStatus } from "@/types"
import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; className: string }> = {
  PENDING:     { label: "Pendiente",   className: "bg-amber-100     text-amber-700  border-amber-300"     },
  CONFIRMED:   { label: "Confirmada",  className: "bg-green-100     text-green-700  border-green-300"     },
  IN_PROGRESS: { label: "En proceso",  className: "bg-blue-100      text-blue-700   border-blue-300"      },
  COMPLETED:   { label: "Completada",  className: "bg-green-100     text-green-700  border-green-300"     },
  CANCELLED:   { label: "Cancelada",   className: "bg-red-100       text-red-700    border-red-300"       },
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
