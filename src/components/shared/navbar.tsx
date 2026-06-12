"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { History, Car, CalendarPlus, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"


export function Navbar({ userName, vehicleCount = 1 }: { userName: string; role?: "CLIENT" | "ADMIN"; vehicleCount?: number }) {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex w-52 shrink-0 flex-col h-screen sticky top-0 border-r border-white/[0.06] bg-background">

      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center border-b border-white/[0.06] px-4">
        <span className="text-sm font-bold tracking-tight text-white">
          Vilcon Electromecánica
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-0.5 p-3">
        {/* Mis citas */}
        <Link
          href="/dashboard"
          className={cn(
            "flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-all",
            pathname === "/dashboard"
              ? "bg-primary text-white"
              : "text-white/50 hover:bg-white hover:text-background"
          )}
        >
          <History className="h-4 w-4 shrink-0" />
          Mis citas
        </Link>

        {/* Reservar cita */}
        <Link
          href="/book"
          className={cn(
            "flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-all",
            pathname.startsWith("/book")
              ? "bg-primary text-white"
              : "text-white/50 hover:bg-white hover:text-background"
          )}
        >
          <CalendarPlus className="h-4 w-4 shrink-0" />
          Reservar cita
        </Link>

        {/* Mi Vehículo / Mis Vehículos */}
        <Link
          href="/vehicles"
          className={cn(
            "flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-all",
            pathname.startsWith("/vehicles")
              ? "bg-primary text-white"
              : "text-white/50 hover:bg-white hover:text-background"
          )}
        >
          <Car className="h-4 w-4 shrink-0" />
          Garaje
        </Link>
      </nav>

      {/* User + logout */}
      <div className="shrink-0 border-t border-white/[0.06] p-3">
        <div className="flex items-center gap-2">
          <Link
            href="/profile"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 transition-colors hover:border-transparent hover:bg-white hover:text-background group"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-xs font-bold text-white/50 transition-colors group-hover:bg-black/10 group-hover:text-background">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="truncate text-sm text-white/50 transition-colors group-hover:text-background">{userName}</span>
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-white hover:text-background"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  )
}
