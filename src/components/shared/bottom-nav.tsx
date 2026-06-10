"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { LayoutDashboard, CalendarPlus, Car, User, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; cta?: boolean }

const CLIENT_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Inicio",   icon: LayoutDashboard },
  { href: "/book",      label: "Reservar", icon: CalendarPlus, cta: true },
  { href: "/vehicles",  label: "Mi Coche", icon: Car },
  { href: "/profile",   label: "Perfil",   icon: User },
]

export function BottomNav({ role = "CLIENT" }: { role?: "CLIENT" | "ADMIN" }) {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-stretch border-t border-white/[0.06] bg-background/95 backdrop-blur-md md:hidden">
      {CLIENT_ITEMS.map(({ href, label, icon: Icon, cta }) => {
        const active = pathname === href || pathname.startsWith(href + "/")
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              cta
                ? "bg-primary text-white"
                : active
                ? "text-primary"
                : "text-white/30 hover:text-white/60"
            )}
          >
            <Icon className={cn("h-5 w-5", cta && "h-6 w-6")} />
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
