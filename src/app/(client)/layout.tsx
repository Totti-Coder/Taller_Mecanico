import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { BottomNav } from "@/components/shared/bottom-nav"

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/login")
  if (session.user.role === "ADMIN") redirect("/admin")

  const userName = session.user.name ?? session.user.email ?? ""

  return (
    <div className="flex min-h-screen flex-col bg-[#111111]">
      <Navbar userName={userName} role="CLIENT" />

      {/* Mobile top bar */}
      <header className="sticky top-0 z-50 flex h-12 items-center justify-between border-b border-white/[0.06] bg-background/95 px-4 backdrop-blur-md md:hidden">
        <span className="flex items-center gap-2 text-sm font-bold tracking-wider text-white uppercase">
          Vilcon
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
          {userName.charAt(0).toUpperCase()}
        </div>
      </header>

      <main className="flex-1 pb-16 md:pb-0">
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
