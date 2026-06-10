"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { LayoutDashboard, CalendarDays, Car, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

const ITEMS = [
  { href: "/admin",              label: "Panel",     icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Citas",     icon: CalendarDays    },
  { href: "/admin/vehicles",     label: "Vehículos", icon: Car             },
]

export function AdminBottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-stretch border-t border-white/[0.06] bg-background/95 backdrop-blur-md md:hidden">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/admin" && pathname.startsWith(href))
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              active ? "text-primary" : "text-white/30 hover:text-white/60"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        )
      })}

      <form action={logoutAction} className="flex flex-1">
        <button
          type="submit"
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-white/30 transition-colors hover:text-red-400"
        >
          <LogOut className="h-5 w-5" />
          Salir
        </button>
      </form>
    </nav>
  )
}
