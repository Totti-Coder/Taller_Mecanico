"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { History, Car, CalendarPlus, LogOut, Cog } from "lucide-react"
import { cn } from "@/lib/utils"


export function Navbar({ userName, vehicleCount = 1 }: { userName: string; role?: "CLIENT" | "ADMIN"; vehicleCount?: number }) {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex w-52 shrink-0 flex-col h-screen sticky top-0 border-r border-border bg-muted">

      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <Cog className="h-5 w-5 text-primary" />
          <span className="text-[18px] font-bold tracking-[-0.3px] text-foreground">Vilcon.</span>
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-0.5 p-3">
        {/* Mis citas */}
        <Link
          href="/dashboard"
          className={cn(
            "flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-all",
            pathname === "/dashboard"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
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
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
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
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Car className="h-4 w-4 shrink-0" />
          Garaje
        </Link>
      </nav>

      {/* User + logout */}
      <div className="shrink-0 border-t border-border p-3">
        <div className="flex items-center gap-2">
          <Link
            href="/profile"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5 transition-colors hover:border-transparent hover:bg-muted hover:text-foreground group"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="truncate text-sm text-muted-foreground transition-colors group-hover:text-foreground">{userName}</span>
          </Link>

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
