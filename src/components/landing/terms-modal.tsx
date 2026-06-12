"use client"

import { useEffect, useRef } from "react"
import { X, Shield, CalendarX, Wrench, CreditCard, Lock, Car, FileText, AlertCircle } from "lucide-react"
import { WORKSHOP } from "@/lib/constants"

type Props = { open: boolean; onClose: () => void }

const SECTIONS = [
  {
    icon: CalendarX,
    title: "Reserva y cancelación",
    content: [
      "La reserva de cita queda confirmada tras recibir el correo de confirmación. Hasta ese momento, el hueco no está garantizado.",
      "Puedes cancelar o modificar tu cita hasta 24 horas antes del horario reservado sin ningún coste.",
      "Las cancelaciones realizadas con menos de 24 horas de antelación podrán suponer la pérdida del turno prioritario en la siguiente reserva.",
      "En caso de no presentarse a la cita sin previo aviso (no-show), el taller se reserva el derecho a requerir confirmación adicional en futuras reservas.",
      `${WORKSHOP.name} podrá cancelar o reprogramar una cita por causas de fuerza mayor (avería de equipos, incidencias de suministro, festivos no previstos), notificando al cliente con la mayor antelación posible.`,
    ],
  },
  {
    icon: Wrench,
    title: "Presupuesto y alcance del servicio",
    content: [
      "Los precios mostrados en la plataforma corresponden al servicio estándar descrito. Intervenciones adicionales detectadas durante el trabajo serán comunicadas al cliente antes de ejecutarse.",
      "Ningún trabajo adicional al presupuestado se realizará sin la autorización expresa del cliente, ya sea presencial, telefónica o por escrito.",
      "El tiempo estimado de cada servicio es orientativo. Factores como el estado del vehículo o la disponibilidad de piezas pueden alterar el plazo.",
      "Los precios incluyen mano de obra e IVA vigente (21%). Las piezas de recambio se presupuestan aparte salvo indicación expresa en la descripción del servicio.",
    ],
  },
  {
    icon: Shield,
    title: "Garantía del servicio",
    content: [
      "Todos los trabajos realizados en el taller cuentan con una garantía mínima de 3 meses o 5.000 km en mano de obra, lo que ocurra primero.",
      "Las piezas originales o de primer equipo (OEM) incorporan la garantía del fabricante, que puede ser superior a la indicada.",
      "La garantía queda anulada si el vehículo ha sido manipulado por terceros en la zona intervenida, o si no se han seguido las indicaciones de mantenimiento proporcionadas.",
      "Para hacer efectiva la garantía, el cliente debe presentar la factura del servicio realizado.",
    ],
  },
  {
    icon: Car,
    title: "Responsabilidad sobre el vehículo",
    content: [
      "Durante la estancia del vehículo en las instalaciones, el taller responde de su custodia con la diligencia de un profesional del sector.",
      "El cliente deberá retirar del vehículo objetos de valor, documentación personal y efectivo antes de la entrega. El taller no se responsabiliza de la pérdida de objetos personales no relacionados con el servicio.",
      "En caso de detectar daños previos o anomalías en el estado general del vehículo al recibirlo, se dejará constancia en el albarán de entrada.",
      "Los vehículos no retirados en las 48 horas siguientes a la finalización del servicio podrán incurrir en gastos de custodia.",
    ],
  },
  {
    icon: CreditCard,
    title: "Condiciones de pago",
    content: [
      "El pago del servicio se efectuará a la entrega del vehículo, salvo acuerdo previo por escrito. Se aceptan efectivo, tarjeta de débito/crédito y transferencia bancaria.",
      "El taller emitirá factura detallada de todos los trabajos y piezas empleadas.",
      "En caso de presupuesto aceptado y posterior desistimiento por parte del cliente una vez iniciado el trabajo, podrán facturarse los materiales ya utilizados y la parte proporcional de la mano de obra.",
      "Las reclamaciones relativas a la factura deberán realizarse en el plazo máximo de 7 días naturales desde la emisión.",
    ],
  },
  {
    icon: Lock,
    title: "Protección de datos (RGPD)",
    content: [
      `Los datos personales proporcionados al reservar una cita serán tratados por ${WORKSHOP.name} como responsable del tratamiento, con la finalidad de gestionar la reserva, el historial de servicio y la comunicación con el cliente.`,
      "La base legal del tratamiento es la ejecución del contrato de servicio. Los datos no serán cedidos a terceros salvo obligación legal.",
      "El cliente tiene derecho de acceso, rectificación, supresión, portabilidad y oposición al tratamiento de sus datos, ejercitables escribiendo a la dirección del taller.",
      "Los datos se conservarán durante el tiempo necesario para cumplir la finalidad indicada y las obligaciones legales aplicables (mínimo 5 años por obligaciones fiscales).",
      "Para más información, puede consultar nuestra Política de Privacidad completa en las instalaciones del taller o solicitarla por email.",
    ],
  },
  {
    icon: FileText,
    title: "Propiedad intelectual y uso de la plataforma",
    content: [
      `El contenido de esta plataforma (textos, imágenes, logotipos, diseño) es propiedad de ${WORKSHOP.name} o de sus licenciantes. Queda prohibida su reproducción sin autorización expresa.`,
      "El usuario se compromete a hacer un uso lícito de la plataforma, absteniéndose de cualquier acción que pueda dañar, inutilizar o deteriorar el servicio.",
      "El taller se reserva el derecho de modificar las presentes condiciones, publicando la versión actualizada en esta misma plataforma con indicación de la fecha de última actualización.",
    ],
  },
  {
    icon: AlertCircle,
    title: "Legislación aplicable y resolución de conflictos",
    content: [
      "Las presentes condiciones se rigen por la legislación española vigente, en particular por el Real Decreto Legislativo 1/2007 (Ley General para la Defensa de los Consumidores y Usuarios) y la Ley 7/1998 sobre Condiciones Generales de la Contratación.",
      "En caso de controversia, las partes se someterán a los Juzgados y Tribunales del domicilio del consumidor, renunciando expresamente a cualquier otro fuero que pudiera corresponderles.",
      "Para reclamaciones, el cliente puede dirigirse a las Oficinas Municipales de Información al Consumidor (OMIC) de Gijón o a la Junta Arbitral de Consumo del Principado de Asturias.",
    ],
  },
]

export function TermsModal({ open, onClose }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative flex w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-background shadow-2xl sm:rounded-2xl"
        style={{ maxHeight: "90dvh" }}
      >

        {/* Sticky header */}
        <div className="flex shrink-0 items-start justify-between border-b border-border px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Legal</p>
            <h2 className="mt-0.5 text-lg font-black tracking-tight text-foreground">Términos y condiciones</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {WORKSHOP.name} · Última actualización: junio 2026
            </p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 [scrollbar-width:thin]">

          <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
            Al utilizar la plataforma de reservas de <strong className="text-foreground">{WORKSHOP.name}</strong>, el cliente acepta las presentes condiciones generales de servicio. Le rogamos las lea detenidamente antes de confirmar su cita.
          </p>

          <div className="space-y-8">
            {SECTIONS.map(({ icon: Icon, title, content }, i) => (
              <div key={i}>
                {/* Section header */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                    <Icon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">{i + 1}. {title}</h3>
                </div>

                {/* Points */}
                <ul className="space-y-2 pl-10">
                  {content.map((point, j) => (
                    <li key={j} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/40" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
            Documento sujeto a revisión periódica. Para cualquier consulta legal puede contactar con nosotros en <strong className="text-foreground">{WORKSHOP.address.full}</strong> o llamando al <strong className="text-foreground">{WORKSHOP.phone}</strong>.
          </div>
        </div>

        {/* Sticky footer */}
        <div className="shrink-0 border-t border-border bg-background px-6 py-4">
          <button
            onClick={onClose}
            className="flex w-full items-center justify-center rounded-xl bg-primary py-3 text-sm font-bold text-white transition-colors hover:bg-primary/90"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}
