"use client"

import { useState, useActionState }             from "react"
import { createGuestAppointmentAction }          from "@/server/actions/guest-appointment.actions"
import { DatetimePicker }                        from "./datetime-picker"
import { BookingStepper }                        from "./booking-stepper"
import { Label }                                 from "@/components/ui/label"
import { Input }                                 from "@/components/ui/input"
import { Textarea }                              from "@/components/ui/textarea"
import { cn }                                    from "@/lib/utils"
import { WORKSHOP }                              from "@/lib/constants"
import {
  User, Mail, Phone, Car, Hash,
  Wrench, ChevronRight, ArrowLeft,
  AlertCircle, Loader2, CheckCircle2, XCircle,
  Clock, Bell, CalendarCheck, MailCheck,
  Droplets, Disc3, CircleDot, ScanSearch,
} from "lucide-react"
import { format }        from "date-fns"
import { es }            from "date-fns/locale"
import type { ServiceCategory, ActionState } from "@/types"
import type { LucideIcon }      from "lucide-react"
import { PromptInput, PromptInputTextarea } from "@/components/ui/prompt-input"

// ── Workshop status ────────────────────────────────────────────────────────

function getWorkshopStatus() {
  const now  = new Date()
  const hour = now.getHours()
  const day  = now.getDay()

  if (day === 0)
    return { open: false, line1: "Cerrado hoy (Domingo)", line2: "Abrimos el lunes a las 9:00h" }
  if (day === 6) {
    if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.satClose)
      return { open: true,  line1: "Abierto — Sábado",      line2: `Cierra a las ${WORKSHOP.hours.satClose}:00h` }
    return { open: false, line1: "Cerrado (Sábado tarde)", line2: "Abrimos el lunes a las 9:00h" }
  }
  if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.close)
    return { open: true,  line1: "Abierto",    line2: `Cierra a las ${WORKSHOP.hours.close}:00h` }
  if (hour < WORKSHOP.hours.open)
    return { open: false, line1: "Cerrado ahora", line2: `Abre hoy a las ${WORKSHOP.hours.open}:00h` }
  return { open: false, line1: "Cerrado", line2: "Abrimos mañana a las 9:00h" }
}

// ── Icon map ───────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, LucideIcon> = {
  Wrench:         Droplets,
  CircleAlert:    Disc3,
  Circle:         CircleDot,
  ClipboardCheck: ScanSearch,
}

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Wrench
  return <Icon className={className} />
}

// ── Types ──────────────────────────────────────────────────────────────────

type GuestData = {
  guestName:    string
  guestEmail:   string
  guestPhone:   string
  plate:        string
  vehicleBrand: string
  vehicleModel: string
  vehicleYear:  string
  serviceId:    string
  scheduledAt:  string
  clientNotes:  string
}

const EMPTY: GuestData = {
  guestName:    "",
  guestEmail:   "",
  guestPhone:   "",
  plate:        "",
  vehicleBrand: "",
  vehicleModel: "",
  vehicleYear:  "",
  serviceId:    "",
  scheduledAt:  "",
  clientNotes:  "",
}

function step1Valid(d: GuestData) {
  return (
    d.guestName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.guestEmail) &&
    d.plate.trim().length >= 4 &&
    d.vehicleBrand.trim() !== "" &&
    d.vehicleModel.trim() !== ""
  )
}

function step1Errors(d: GuestData) {
  return {
    guestName:    d.guestName.trim().length < 2    ? "Nombre obligatorio (mín. 2 caracteres)" : null,
    guestEmail:   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.guestEmail) ? "Email inválido" : null,
    plate:        d.plate.trim().length < 4         ? "Matrícula obligatoria" : null,
    vehicleBrand: d.vehicleBrand.trim() === ""      ? "Marca obligatoria" : null,
    vehicleModel: d.vehicleModel.trim() === ""      ? "Modelo obligatorio" : null,
  }
}
function step3Valid(d: GuestData) { return d.scheduledAt !== "" }

function FieldError({ msg }: { msg?: string[] }) {
  if (!msg?.length) return null
  return <p className="mt-1 text-xs text-red-600">{msg[0]}</p>
}

const INPUT_CLS = "border-border bg-muted/40 text-foreground placeholder:text-muted-foreground/30 focus-visible:border-primary/40"

// ── Component ──────────────────────────────────────────────────────────────

type Props = {
  categories:  ServiceCategory[]
  bookedSlots: string[]
}

export function GuestForm({ categories, bookedSlots }: Props) {
  const [step, setStep]                = useState<1 | 2 | 3>(1)
  const [data, setData]                = useState<GuestData>(EMPTY)
  const [selectedCategoryId, setCatId] = useState<string | null>(null)
  const [showErrors, setShowErrors]    = useState(false)
  const [selectedDay, setSelectedDay]  = useState<Date | null>(null)
  const [state, formAction, isPending] = useActionState<
    ActionState<{ email: string }> | undefined,
    FormData
  >(createGuestAppointmentAction, undefined)

  function field(name: keyof GuestData, value: string) {
    setData(prev => ({ ...prev, [name]: value }))
  }

  function goToStep(n: number) {
    setStep(n as 1 | 2 | 3)
    if (n <= 2) setCatId(null)
  }

  const fieldErrors     = (!state?.ok && state?.fieldErrors) ? state.fieldErrors : {}
  const selectedService = categories.flatMap(c => c.services).find(s => s.id === data.serviceId)
  const selectedCat     = categories.find(c => c.id === selectedCategoryId)
  const ws              = getWorkshopStatus()
  const v1Err           = step1Errors(data)

  const successEmail = state?.ok ? (state.data as { email: string }).email : null

  return (
    <div>
      {/* ── Success modal ─────────────────────────────────────────────── */}
      {successEmail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-4 pb-6 backdrop-blur-sm sm:items-center sm:pb-0">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">

            <div className="mb-5 flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
                <MailCheck className="h-8 w-8 text-primary" />
              </div>
              <h2 className="mb-1 text-lg font-black text-foreground">¡Solicitud enviada!</h2>
              <p className="text-sm text-muted-foreground">
                Te hemos enviado un email de confirmación a
              </p>
              <p className="mt-1 text-sm font-bold text-foreground break-all">{successEmail}</p>
            </div>

            <div className="mb-5 space-y-2">
              {[
                { icon: "✉️", label: "Abre el email y pulsa", value: "Confirmar mi cita" },
                { icon: "⏱️", label: "El enlace caduca en",   value: "10 minutos"        },
                { icon: "📁", label: "Revisa también",        value: "Spam / No deseado" },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
                  <span className="text-lg leading-none">{icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-semibold text-foreground">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <a
              href="/"
              className="flex w-full items-center justify-center rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Volver al inicio
            </a>
          </div>
        </div>
      )}


      {/* ── STEP 1: Contact + Vehicle ──────────────────────────────────── */}
      {step === 1 && (
        <>
          <BookingStepper current={step} onStepClick={goToStep} />
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

          {/* Sidebar */}
          <div className="lg:sticky lg:top-8">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Estado del taller
              </p>
              <div className="flex items-center gap-2.5">
                {ws.open
                  ? <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  : <XCircle      className="h-5 w-5 text-muted-foreground/40" />}
                <p className={`text-lg font-bold ${ws.open ? "text-emerald-600" : "text-muted-foreground"}`}>
                  {ws.line1}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{ws.line2}</p>
              <div className="mt-4 border-t border-border pt-4 space-y-2">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-foreground">Horario</p>
                {[
                  { day: "Lunes – Viernes", hours: "9:00 – 18:00" },
                  { day: "Sábado",           hours: "9:00 – 14:00" },
                  { day: "Domingo",          hours: "Cerrado"       },
                ].map(({ day, hours }) => (
                  <div key={day} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{day}</span>
                    <span className="text-base font-bold text-foreground">
                      {hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div>
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-foreground">Tus datos</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Introduce tu información de contacto y los datos del vehículo.
                </p>
              </div>
              {/* Contact section */}
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Contacto</p>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="guestName" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                      <User className="h-3.5 w-3.5" /> Nombre completo <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="guestName"
                      value={data.guestName}
                      onChange={e => field("guestName", e.target.value)}
                      placeholder="Juan García"
                      maxLength={100}
                      className={cn(INPUT_CLS, showErrors && v1Err.guestName && "border-red-400 focus-visible:border-red-400")}
                    />
                    {showErrors && v1Err.guestName && <p className="mt-1 text-xs text-red-500">{v1Err.guestName}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="guestEmail" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                        <Mail className="h-3.5 w-3.5" /> Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="guestEmail"
                        type="email"
                        value={data.guestEmail}
                        onChange={e => field("guestEmail", e.target.value)}
                        placeholder="juan@email.com"
                        maxLength={254}
                        className={cn(INPUT_CLS, showErrors && v1Err.guestEmail && "border-red-400 focus-visible:border-red-400")}
                      />
                      {showErrors && v1Err.guestEmail && <p className="mt-1 text-xs text-red-500">{v1Err.guestEmail}</p>}
                    </div>
                    <div>
                      <Label htmlFor="guestPhone" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                        <Phone className="h-3.5 w-3.5" /> Teléfono{" "}
                        <span className="font-normal normal-case text-muted-foreground/40">(opcional)</span>
                      </Label>
                      <Input
                        id="guestPhone"
                        type="tel"
                        value={data.guestPhone}
                        onChange={e => field("guestPhone", e.target.value)}
                        placeholder="+34 600 000 000"
                        maxLength={20}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle section */}
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Vehículo</p>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="plate" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                        <Hash className="h-3.5 w-3.5" /> Matrícula <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="plate"
                        value={data.plate}
                        onChange={e => field("plate", e.target.value.toUpperCase())}
                        placeholder="1234ABC"
                        maxLength={10}
                        className={cn(INPUT_CLS, "font-mono", showErrors && v1Err.plate && "border-red-400 focus-visible:border-red-400")}
                      />
                      {showErrors && v1Err.plate && <p className="mt-1 text-xs text-red-500">{v1Err.plate}</p>}
                    </div>
                    <div>
                      <Label htmlFor="vehicleYear" className="mb-1.5 text-xs font-semibold text-foreground/80">
                        Año{" "}
                        <span className="font-normal normal-case text-muted-foreground/40">(opcional)</span>
                      </Label>
                      <Input
                        id="vehicleYear"
                        type="number"
                        value={data.vehicleYear}
                        onChange={e => field("vehicleYear", e.target.value)}
                        placeholder={String(new Date().getFullYear())}
                        min={1960}
                        max={new Date().getFullYear() + 1}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="vehicleBrand" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                        <Car className="h-3.5 w-3.5" /> Marca <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="vehicleBrand"
                        value={data.vehicleBrand}
                        onChange={e => field("vehicleBrand", e.target.value)}
                        placeholder="Seat"
                        maxLength={60}
                        className={cn(INPUT_CLS, showErrors && v1Err.vehicleBrand && "border-red-400 focus-visible:border-red-400")}
                      />
                      {showErrors && v1Err.vehicleBrand && <p className="mt-1 text-xs text-red-500">{v1Err.vehicleBrand}</p>}
                    </div>
                    <div>
                      <Label htmlFor="vehicleModel" className="mb-1.5 text-xs font-semibold text-foreground/80">
                        Modelo <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="vehicleModel"
                        value={data.vehicleModel}
                        onChange={e => field("vehicleModel", e.target.value)}
                        placeholder="León"
                        maxLength={60}
                        className={cn(INPUT_CLS, showErrors && v1Err.vehicleModel && "border-red-400 focus-visible:border-red-400")}
                      />
                      {showErrors && v1Err.vehicleModel && <p className="mt-1 text-xs text-red-500">{v1Err.vehicleModel}</p>}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <button
              type="button"
              onClick={() => {
                if (step1Valid(data)) { setShowErrors(false); setStep(2) }
                else setShowErrors(true)
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors duration-200 hover:bg-primary/90 active:scale-[0.99]"
            >
              Continuar <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        </>
      )}

      {/* ── STEP 2: Service selection ──────────────────────────────────── */}
      {step === 2 && (
        <div className="mt-6">
          <BookingStepper current={step} onStepClick={goToStep} />
          {!selectedCategoryId ? (
            /* Category grid */
            <>
              <h2 className="mb-1 text-xl font-bold text-foreground">Tipo de Intervención</h2>
              <p className="mb-6 text-sm text-muted-foreground">
                Selecciona la categoría de servicio que necesitas.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCatId(cat.id)}
                    className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-7 text-center transition-all hover:border-primary hover:bg-primary active:scale-95"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 transition-colors group-hover:bg-white/20">
                      <CategoryIcon name={cat.icon} className="h-7 w-7 text-primary group-hover:text-white transition-colors" />
                    </div>
                    <span className="text-sm font-semibold text-foreground/80 transition-colors group-hover:text-white">
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Service list */
            <>
              <button
                type="button"
                onClick={() => setCatId(null)}
                className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground/50 transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Volver
              </button>
              <h2 className="mb-1 text-xl font-bold text-foreground">¿Qué servicio necesitas?</h2>
              <p className="mb-5 text-sm text-muted-foreground">Selecciona el tipo de trabajo a realizar.</p>
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-border/50" />
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                  <CategoryIcon name={selectedCat!.icon} className="h-3.5 w-3.5" />
                  {selectedCat!.name}
                </span>
                <div className="h-px flex-1 bg-border/50" />
              </div>
              <div className="space-y-2">
                {selectedCat!.services.map(svc => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => { field("serviceId", svc.id); setStep(3) }}
                    className="group flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-primary hover:bg-primary active:scale-[0.99]"
                  >
                    <div className="flex-1 pr-4">
                      <p className="font-semibold text-foreground transition-colors group-hover:text-white">
                        {svc.name}
                      </p>
                      <p className="mt-0.5 text-sm leading-snug text-muted-foreground group-hover:text-white/80 transition-colors">{svc.description}</p>
                      <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground/50 group-hover:text-white/60 transition-colors">
                        <Clock className="h-3 w-3" />
                        {svc.durationMin} min
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-bold text-foreground group-hover:text-white transition-colors">{svc.price.toFixed(2)} €</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/30 transition-colors group-hover:text-white" />
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── STEP 3: Datetime + confirm ─────────────────────────────────── */}
      {step === 3 && (
        <>
          <BookingStepper current={step} onStepClick={goToStep} />
          <form action={formAction} className="mt-6">
          {/* Hidden fields */}
          <input type="hidden" name="guestName"    value={data.guestName} />
          <input type="hidden" name="guestEmail"   value={data.guestEmail} />
          <input type="hidden" name="guestPhone"   value={data.guestPhone} />
          <input type="hidden" name="plate"        value={data.plate} />
          <input type="hidden" name="vehicleBrand" value={data.vehicleBrand} />
          <input type="hidden" name="vehicleModel" value={data.vehicleModel} />
          <input type="hidden" name="vehicleYear"  value={data.vehicleYear} />
          <input type="hidden" name="serviceId"    value={data.serviceId} />
          <input type="hidden" name="scheduledAt"  value={data.scheduledAt} />

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

            {/* Summary card */}
            <div className="lg:sticky lg:top-8">
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Resumen</p>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{data.vehicleBrand} {data.vehicleModel}</p>
                    <p className="text-xs text-muted-foreground">
                      {data.plate}{data.vehicleYear ? ` · ${data.vehicleYear}` : ""}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-border" />

                {selectedService && (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                        <Wrench className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-foreground">{selectedService.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {categories.find(c => c.services.some(s => s.id === data.serviceId))?.name}
                        </p>
                      </div>
                    </div>
                    <div className="my-5 border-t border-border" />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Precio</span>
                        <span className="font-bold text-foreground">{selectedService.price.toFixed(2)} €</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 text-primary/60" />
                          Duración estimada
                        </span>
                        <span className="font-semibold text-muted-foreground">{selectedService.durationMin} min</span>
                      </div>
                    </div>
                    <div className="my-5 border-t border-border" />
                  </>
                )}

                <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 px-3 py-3 text-sm font-medium text-foreground/80">
                  <Bell className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>Recibirás un email para confirmar tu cita</span>
                </div>
              </div>
            </div>

            {/* Date picker + notes + submit */}
            <div>
              <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">Elige fecha y hora</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Selecciona un hueco disponible para tu cita.</p>
                </div>

                <DatetimePicker
                  bookedSlots={bookedSlots}
                  selected={data.scheduledAt}
                  onSelect={iso => field("scheduledAt", iso)}
                  onDayChange={day => { setSelectedDay(day); if (!day) field("scheduledAt", "") }}
                />

                {(data.scheduledAt || selectedDay) && (
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-3 text-sm text-foreground/80">
                    <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
                    <strong>
                      {data.scheduledAt
                        ? format(new Date(data.scheduledAt), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })
                        : format(selectedDay!, "EEEE d 'de' MMMM", { locale: es })}
                    </strong>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between">
                    <Label htmlFor="clientNotes" className="text-xl font-bold text-foreground">
                      Notas adicionales{" "}
                      <span className="text-sm font-normal text-muted-foreground">(opcional)</span>
                    </Label>
                    <span className="text-xs text-muted-foreground/60">{data.clientNotes.length}/500</span>
                  </div>
                  <PromptInput
                    value={data.clientNotes}
                    onValueChange={v => field("clientNotes", v)}
                    maxHeight={200}
                    className="w-full border-border bg-background"
                  >
                    <PromptInputTextarea
                      id="clientNotes"
                      name="clientNotes"
                      placeholder="Describe cualquier detalle relevante sobre el problema o el vehículo..."
                      maxLength={500}
                      className="text-foreground placeholder:text-muted-foreground/50 text-sm"
                    />
                  </PromptInput>
                  <input type="hidden" name="clientNotes" value={data.clientNotes} />
                </div>
              </div>

              {state && !state.ok && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {state.error}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending || !step3Valid(data)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors duration-200 hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Reservando...</>
                ) : (
                  "Solicitar cita"
                )}
              </button>
            </div>
          </div>
        </form>
        </>
      )}
    </div>
  )
}
