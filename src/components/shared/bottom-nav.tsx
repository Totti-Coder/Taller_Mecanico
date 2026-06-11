"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarCheck, CalendarPlus, Car, User } from "lucide-react"
import { cn } from "@/lib/utils"

type NavItem = { href: string; label: string; icon: React.ElementType }

const CLIENT_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Citas",    icon: CalendarCheck },
  { href: "/book",      label: "Reservar", icon: CalendarPlus },
  { href: "/vehicles",  label: "Mi Coche", icon: Car },
]

export function BottomNav({ role = "CLIENT" }: { role?: "CLIENT" | "ADMIN" }) {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
    >
      <div style={{ width: "80%", margin: "0 auto" }} className="flex items-center justify-around rounded-full border border-white/10 bg-black/60 backdrop-blur-md px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        {CLIENT_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10px] font-semibold transition-all",
                active
                  ? "bg-primary text-white"
                  : "text-white/70 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
