import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AdminNavbar } from "@/components/admin/admin-navbar"
import { AdminBottomNav } from "@/components/admin/admin-bottom-nav"
import { AdminProfileButton } from "@/components/admin/admin-profile-button"
import { Cog } from "lucide-react"
import Link from "next/link"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user)               redirect("/")
  if (session.user.role !== "ADMIN") redirect("/dashboard")

  const userName = session.user.name ?? session.user.email ?? "Admin"

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <AdminNavbar userName={userName} />

      {/* Main column (mobile top bar + content + mobile bottom nav) */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Mobile top bar */}
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-sm md:hidden">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <Cog className="h-5 w-5 text-primary" />
            <span className="text-[18px] font-bold tracking-[-0.3px] text-foreground">Vilcon.</span>
          </Link>
          <AdminProfileButton />
        </header>

        <main className="flex-1 pb-28 md:pb-0">
          {children}
        </main>

        <AdminBottomNav />
      </div>
    </div>
  )
}
