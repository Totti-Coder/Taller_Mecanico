import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AdminNavbar } from "@/components/admin/admin-navbar"
import { AdminBottomNav } from "@/components/admin/admin-bottom-nav"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user)               redirect("/login")
  if (session.user.role !== "ADMIN") redirect("/dashboard")

  const userName = session.user.name ?? session.user.email ?? "Admin"

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Desktop navbar */}
      <AdminNavbar userName={userName} />

      {/* Mobile top bar */}
      <header className="sticky top-0 z-50 flex h-12 items-center justify-between border-b border-white/[0.06] bg-background/95 px-4 backdrop-blur-sm md:hidden">
        <span className="text-sm font-bold tracking-widest text-white uppercase">
          Vilcon — Admin
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </div>
      </header>

      <main className="flex-1 pb-16 md:pb-0">
        {children}
      </main>

      <AdminBottomNav />
    </div>
  )
}
