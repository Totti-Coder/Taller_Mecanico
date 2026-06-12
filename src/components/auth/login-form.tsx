"use client"

import { useActionState, useEffect, useState } from "react"
import { loginAction } from "@/server/actions/auth.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react"

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined)
  const [inputKey, setInputKey] = useState(0)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (state) setInputKey(k => k + 1)
  }, [state])

  const submitted = state?.ok === false ? state.submitted : undefined

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.ok && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">
          Email
        </Label>
        <Input
          key={inputKey}
          id="email" name="email" type="email"
          autoComplete="email" required
          placeholder="tu@email.com"
          defaultValue={submitted?.email ?? ""}
          className="h-10 bg-surface-2 border-white/10 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary focus-visible:ring-primary/20"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-sm font-medium text-foreground">
          Contraseña
        </Label>
        <div className="relative">
          <Input
            id="password" name="password" type={showPassword ? "text" : "password"}
            autoComplete="current-password" required
            placeholder="••••••••"
            className="h-10 bg-surface-2 border-white/10 pr-10 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary focus-visible:ring-primary/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword(s => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 transition-colors hover:text-white/60"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-1 h-11 w-full bg-gradient-to-b from-primary to-primary/80 font-semibold text-white ring-1 ring-inset ring-white/10 transition-all duration-150 hover:from-primary/95 hover:to-primary/75 active:scale-[0.98] active:from-primary/90 active:to-primary/70 disabled:opacity-60"
      >
        {isPending
          ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Entrando...</>
          : "Iniciar sesión"
        }
      </Button>
    </form>
  )
}
