import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/shared/navbar"
import { BottomNav } from "@/components/shared/bottom-nav"
import { ProfileButton } from "@/components/shared/profile-button"

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/")
  if (session.user.role === "ADMIN") redirect("/admin")

  const userName = session.user.name ?? session.user.email ?? ""

  return (
    <div className="flex min-h-screen flex-col bg-[#111111]">
      <Navbar userName={userName} role="CLIENT" />

      {/* Mobile top bar */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-white/[0.06] bg-background/95 px-4 backdrop-blur-sm md:hidden">
        <span className="text-sm font-bold tracking-widest text-white uppercase">
          Vilcon Electromecánica
        </span>
        <ProfileButton />
      </header>

      <main className="flex-1 pb-24 md:pb-0">
        {children}
      </main>

      <BottomNav />
    </div>
  )
}
