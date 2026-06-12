import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { BottomNav } from "@/components/shared/bottom-nav"
import { ProfileButton } from "@/components/shared/profile-button"
import { prisma } from "@/lib/prisma"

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
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/[0.06] bg-background/95 px-4 backdrop-blur-sm md:hidden">
          <span className="text-sm font-bold tracking-widest text-white uppercase">
            Vilcon Electromecánica
          </span>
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
