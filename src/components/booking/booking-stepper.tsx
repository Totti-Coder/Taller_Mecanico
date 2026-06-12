import Link from "next/link"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

export function BookingStepper({ current, vehicleId }: { current: 1 | 2 | 3; vehicleId?: string }) {
  const STEPS = [
    { n: 1, label: "Vehículo",     href: "/book" },
    { n: 2, label: "Servicio",     href: vehicleId ? `/book/services?vehicleId=${vehicleId}` : "/book/services" },
    { n: 3, label: "Fecha y hora", href: "/book/confirm" },
  ]

  return (
    <nav aria-label="Pasos de reserva" className="mb-7">
      <ol className="flex items-center justify-center">
        {STEPS.map((step, i) => {
          const done   = current > step.n
          const active = current === step.n

          const circle = (
            <div className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition-all",
              done   && "border-primary bg-primary text-white",
              active && "border-primary bg-primary/10 text-primary",
              !done && !active && "border-white/15 bg-transparent text-white/30"
            )}>
              {done ? <Check className="h-4 w-4" /> : step.n}
            </div>
          )

          return (
            <li key={step.n} className="flex items-center">
              <div className="flex flex-col items-center">
                {done ? (
                  <Link href={step.href} className="transition-opacity hover:opacity-70">
                    {circle}
                  </Link>
                ) : (
                  circle
                )}
                <span className={cn(
                  "mt-1.5 text-[10px] font-semibold uppercase tracking-wide",
                  active ? "text-primary" : done ? "text-primary/50" : "text-white/30"
                )}>
                  {done ? (
                    <Link href={step.href} className="transition-colors hover:text-primary">
                      {step.label}
                    </Link>
                  ) : (
                    step.label
                  )}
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
