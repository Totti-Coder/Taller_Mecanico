"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, CalendarDays, Users, Wrench, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { logoutAction } from "@/server/actions/auth.actions"

const ITEMS = [
  { href: "/admin",              label: "Panel",     icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Citas",     icon: CalendarDays    },
  { href: "/admin/clients",      label: "Clientes",  icon: Users           },
  { href: "/admin/services",     label: "Servicios", icon: Wrench          },
]

export function AdminBottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
    >
      <div style={{ width: "90%", margin: "0 auto" }} className="flex items-center justify-around rounded-full border border-border bg-background/90 backdrop-blur-md px-2 py-1.5 shadow-md">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-semibold transition-all",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          )
        })}

        {/* Logout */}
        <form action={logoutAction} className="flex flex-1">
          <button
            type="submit"
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-semibold text-muted-foreground transition-all hover:text-red-500"
          >
            <LogOut className="h-5 w-5" />
            Salir
          </button>
        </form>
      </div>
    </nav>
  )
}
