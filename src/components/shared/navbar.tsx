"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { Button } from "@/components/ui/button"
import { Wrench, LayoutDashboard, Car, CalendarPlus, CalendarDays, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { WORKSHOP } from "@/lib/constants"

type NavLink = { href: string; label: string; icon: typeof LayoutDashboard; highlight?: boolean }
type NavbarProps = { userName: string; role: "CLIENT" | "ADMIN" }

const CLIENT_LINKS: NavLink[] = [
  { href: "/dashboard", label: "Inicio",        icon: LayoutDashboard },
  { href: "/vehicles",  label: "Mi Vehículo",   icon: Car },
  { href: "/book",      label: "Reservar cita",  icon: CalendarPlus, highlight: true },
]

export function Navbar({ userName, role }: NavbarProps) {
  const pathname   = usePathname()
  const links      = CLIENT_LINKS
  const profileHref = "/profile"

  return (
    <header className="sticky top-0 z-50 hidden border-b border-white/[0.06] bg-background/95 backdrop-blur-md md:block">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">

        {/* Brand */}
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Wrench className="h-4 w-4 text-primary" />
          </span>
          <span className="text-sm font-bold tracking-tight text-white">
            {WORKSHOP.name}
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-0.5">
          {links.map(({ href, label, icon: Icon, highlight }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link key={href} href={href} className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                highlight && !active
                  ? "bg-primary text-white hover:bg-primary/90"
                  : active
                  ? "bg-primary/10 text-primary"
                  : "text-white/50 hover:bg-white/[0.05] hover:text-white"
              )}>
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* User area */}
        <div className="flex items-center gap-2">
          <Link href={profileHref}
            className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 transition-colors hover:border-primary/30 hover:bg-primary/[0.05]">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-white/50">{userName}</span>
          </Link>

          <form action={logoutAction}>
            <Button variant="ghost" size="icon-sm" type="submit"
              className="text-white/30 hover:bg-red-500/10 hover:text-red-400">
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Cerrar sesión</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
