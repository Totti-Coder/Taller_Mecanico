import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

const STEPS = [
  { n: 1, label: "Vehículo" },
  { n: 2, label: "Servicio" },
  { n: 3, label: "Fecha y hora" },
]

export function BookingStepper({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Pasos de reserva" className="mb-7">
      <ol className="flex items-center justify-center">
        {STEPS.map((step, i) => {
          const done   = current > step.n
          const active = current === step.n
          return (
            <li key={step.n} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition-all",
                  done   && "border-primary bg-primary text-white",
                  active && "border-primary bg-primary/10 text-primary",
                  !done && !active && "border-white/15 bg-transparent text-white/30"
                )}>
                  {done ? <Check className="h-4 w-4" /> : step.n}
                </div>
                <span className={cn(
                  "mt-1.5 text-[10px] font-semibold uppercase tracking-wide",
                  active ? "text-primary" : done ? "text-primary/50" : "text-white/30"
                )}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn(
                  "mx-3 mb-5 h-px w-14 transition-colors sm:w-20",
                  current > step.n ? "bg-primary/50" : "bg-white/[0.08]"
                )} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
