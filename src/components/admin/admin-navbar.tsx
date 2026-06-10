"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { LayoutDashboard, CalendarDays, Car, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"

type NavLink = { href: string; label: string; icon: typeof LayoutDashboard }

const ADMIN_LINKS: NavLink[] = [
  { href: "/admin",              label: "Panel",     icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Citas",     icon: CalendarDays    },
  { href: "/admin/vehicles",     label: "Vehículos", icon: Car             },
]

export function AdminNavbar({ userName }: { userName: string }) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 hidden border-b border-white/[0.06] bg-background/95 backdrop-blur-md md:block">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">

        {/* Brand / Logo */}
        <Link href="/admin" className="flex shrink-0 items-center gap-3">
          <Image
            src="/logo-vilcon.png"
            alt="Vilcon Electromecánica"
            width={36}
            height={36}
            className="rounded-sm object-contain"
            priority
          />
          <span className="hidden text-sm font-bold tracking-tight text-white lg:block">
            Vilcon Electromecánica
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-0.5">
          {ADMIN_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary text-white"
                    : "text-white/50 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* User + logout */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-white/50">{userName}</span>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
