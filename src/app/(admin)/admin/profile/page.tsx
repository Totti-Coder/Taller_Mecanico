import type { Metadata } from "next"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { logoutAction } from "@/server/actions/auth.actions"
import { User, LogOut } from "lucide-react"

export const metadata: Metadata = { title: "Perfil — Admin" }

export default async function AdminProfilePage() {
  const session = await auth()
  if (!session?.user) redirect("/")

  const userName = session.user.name ?? session.user.email ?? "Admin"

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Administrador</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Mi perfil</h1>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <User className="h-4 w-4 text-primary" />
          </div>
          <h2 className="font-semibold text-foreground">Información de la cuenta</h2>
        </div>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p><span className="text-muted-foreground/60">Nombre:</span> {userName}</p>
          <p><span className="text-muted-foreground/60">Email:</span> {session.user.email}</p>
        </div>
      </section>

      <form action={logoutAction} className="mt-4">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/[0.06] py-4 text-sm font-semibold text-red-500 transition-all hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </form>
    </div>
  )
}
