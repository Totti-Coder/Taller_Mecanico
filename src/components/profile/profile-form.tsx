"use client"

import { useActionState, useEffect, useState } from "react"
import { updateProfileAction, changePasswordAction } from "@/server/actions/profile.actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle2, Loader2, Eye, EyeOff } from "lucide-react"

const inputCls = "h-10 bg-muted/40 border-border text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/40 focus-visible:ring-primary/10"

type User = { name: string; email: string; phone?: string | null }

export function ProfileForm({ user }: { user: User }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, undefined)

  const fieldError = (f: string) => state && !state.ok ? state.fieldErrors?.[f]?.[0] : undefined

  return (
    <form action={formAction} className="space-y-4">
      {state?.ok && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> {state.message}
        </div>
      )}
      {state && !state.ok && !state.fieldErrors && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
          <AlertCircle className="h-4 w-4" /> {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Nombre completo</Label>
        <Input name="name" defaultValue={user.name} required className={inputCls} />
        {fieldError("name") && <p className="text-xs text-red-600">{fieldError("name")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Email</Label>
        <Input value={user.email} disabled className={`${inputCls} opacity-50 cursor-not-allowed`} />
        <p className="text-xs text-muted-foreground">El email no se puede cambiar.</p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">
          Teléfono <span className="text-muted-foreground">(opcional)</span>
        </Label>
        <Input name="phone" type="tel" defaultValue={user.phone ?? ""} placeholder="600 000 000" className={inputCls} />
        {fieldError("phone") && <p className="text-xs text-red-600">{fieldError("phone")}</p>}
      </div>

      <Button type="submit" disabled={isPending}
        className="h-10 w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
        {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Guardando...</> : "Guardar cambios"}
      </Button>
    </form>
  )
}

function PasswordInput({ name, placeholder, error }: { name: string; placeholder: string; error?: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="space-y-1.5">
      <div className="relative">
        <Input
          name={name}
          type={show ? "text" : "password"}
          required
          placeholder={placeholder}
          className={`${inputCls} pr-10`}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors hover:text-muted-foreground"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}

export function PasswordForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, undefined)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    if (state?.ok) setFormKey(k => k + 1)
  }, [state])

  const fieldError = (f: string) => state && !state.ok ? state.fieldErrors?.[f]?.[0] : undefined

  return (
    <form key={formKey} action={formAction} className="space-y-4">
      {state?.ok && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-600">
          <CheckCircle2 className="h-4 w-4" /> {state.message}
        </div>
      )}
      {state && !state.ok && !state.fieldErrors && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
          <AlertCircle className="h-4 w-4" /> {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Contraseña actual</Label>
        <Input name="currentPassword" type="password" required placeholder="••••••••" className={inputCls} />
        {fieldError("currentPassword") && <p className="text-xs text-red-600">{fieldError("currentPassword")}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Nueva contraseña</Label>
        <PasswordInput name="newPassword" placeholder="Mínimo 12 caracteres" error={fieldError("newPassword")} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Confirmar nueva contraseña</Label>
        <PasswordInput name="confirmPassword" placeholder="Repite la contraseña" error={fieldError("confirmPassword")} />
      </div>

      <Button type="submit" disabled={isPending}
        className="h-10 w-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
        {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cambiando...</> : "Cambiar contraseña"}
      </Button>
    </form>
  )
}
