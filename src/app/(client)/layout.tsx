import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { BottomNav } from "@/components/shared/bottom-nav"
import { ProfileButton } from "@/components/shared/profile-button"
import { prisma } from "@/lib/prisma"
import { Cog } from "lucide-react"
import Link from "next/link"

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/")
  if (session.user.role === "ADMIN") redirect("/admin")

  const userName     = session.user.name ?? session.user.email ?? ""
  const vehicleCount = await prisma.vehicle.count({ where: { userId: session.user.id } })

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <Navbar userName={userName} role="CLIENT" vehicleCount={vehicleCount} />

      {/* Main column (mobile top bar + content + mobile bottom nav) */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Mobile top bar */}
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-sm md:hidden">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <Cog className="h-5 w-5 text-primary" />
            <span className="text-[18px] font-bold tracking-[-0.3px] text-foreground">Vilcon.</span>
          </Link>
          <ProfileButton />
        </header>

        <main className="flex-1 pb-28 md:pb-0">
          {children}
        </main>

        <BottomNav />
      </div>
    </div>
  )
}
