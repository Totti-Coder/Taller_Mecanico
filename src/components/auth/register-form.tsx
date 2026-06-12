"use client"

import { useActionState, useState } from "react"
import { registerAction } from "@/server/actions/auth.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, Eye, EyeOff } from "lucide-react"

const inputCls = "h-10 border-border bg-muted/40 text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary focus-visible:ring-primary/20"

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, undefined)
  const [showPassword, setShowPassword]        = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const fieldError = (field: string) =>
    state && !state.ok ? state.fieldErrors?.[field]?.[0] : undefined

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.ok && !state.fieldErrors && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-sm font-medium text-foreground">Nombre completo</Label>
        <Input id="name" name="name" required placeholder="Juan García" className={inputCls} />
        {fieldError("name") && <p className="text-xs text-red-500">{fieldError("name")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="tu@email.com" className={inputCls} />
        {fieldError("email") && <p className="text-xs text-red-500">{fieldError("email")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone" className="text-sm font-medium text-foreground">
          Teléfono <span className="text-muted-foreground">(opcional)</span>
        </Label>
        <Input id="phone" name="phone" type="tel" placeholder="600 000 000" className={inputCls} />
        {fieldError("phone") && <p className="text-xs text-red-500">{fieldError("phone")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-sm font-medium text-foreground">Contraseña</Label>
        <div className="relative">
          <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required placeholder="Mínimo 8 caracteres" className={`${inputCls} pr-10`} />
          <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors hover:text-muted-foreground">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {fieldError("password") && <p className="text-xs text-red-500">{fieldError("password")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">Confirmar contraseña</Label>
        <div className="relative">
          <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} required placeholder="Repite la contraseña" className={`${inputCls} pr-10`} />
          <button type="button" onClick={() => setShowConfirmPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors hover:text-muted-foreground">
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {fieldError("confirmPassword") && <p className="text-xs text-red-500">{fieldError("confirmPassword")}</p>}
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="mt-1 h-11 w-full bg-gradient-to-b from-primary to-primary/80 font-semibold text-primary-foreground transition-all duration-150 hover:from-primary/95 hover:to-primary/75 active:scale-[0.98] active:from-primary/90 active:to-primary/70 disabled:opacity-60"
      >
        {isPending
          ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creando cuenta...</>
          : "Crear cuenta gratis"
        }
      </Button>
    </form>
  )
}
