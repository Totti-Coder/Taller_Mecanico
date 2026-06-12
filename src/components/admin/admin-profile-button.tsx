"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { User } from "lucide-react"
import { cn } from "@/lib/utils"

export function AdminProfileButton() {
  const pathname = usePathname()
  const active = pathname === "/admin/profile"

  return (
    <Link
      href="/admin/profile"
      className={cn(
        "flex items-center justify-center transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <User className="h-6 w-6" />
    </Link>
  )
}
