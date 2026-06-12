"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarCheck, CalendarPlus, Car } from "lucide-react"
import { cn } from "@/lib/utils"

type NavItem = { href: string; label: string; icon: React.ElementType }

const CLIENT_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Citas",    icon: CalendarCheck },
  { href: "/book",      label: "Reservar", icon: CalendarPlus  },
  { href: "/vehicles",  label: "Garaje",   icon: Car           },
]

export function BottomNav({ role = "CLIENT" }: { role?: "CLIENT" | "ADMIN" }) {
  const pathname          = usePathname()
  const [shrunk, setShrunk] = useState(false)
  const lastScrollY       = useRef(0)

  useEffect(() => {
    function onScroll() {
      const current = window.scrollY
      setShrunk(current > lastScrollY.current && current > 40)
      lastScrollY.current = current
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden transition-all duration-300"
      style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
    >
      <div
        style={{ width: "80%", margin: "0 auto" }}
        className={cn(
          "flex items-center justify-around rounded-full border border-border bg-background/90 backdrop-blur-md shadow-md transition-all duration-300",
          shrunk ? "px-2 py-1" : "px-2 py-1.5"
        )}
      >
        {CLIENT_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center rounded-full font-semibold transition-all duration-300",
                shrunk ? "gap-0 py-1.5" : "gap-0.5 py-2",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className={cn(
                "overflow-hidden transition-all duration-300",
                shrunk ? "max-h-0 opacity-0 text-[0px]" : "max-h-4 opacity-100 text-[10px]"
              )}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
