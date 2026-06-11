import { PrismaClient, FuelType, Role, AppointmentStatus } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import bcrypt from "bcryptjs"
import "dotenv/config"

const pool    = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma  = new PrismaClient({ adapter })

function daysAgo(days: number, hour = 10, minute = 0): Date {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d
}

function daysFuture(days: number, hour = 10, minute = 0): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, minute, 0, 0)
  return d
}

async function main() {
  console.log("Seeding database...")

  // Users
  const adminPassword  = await bcrypt.hash("admin1234",   12)
  const clientPassword = await bcrypt.hash("cliente1234", 12)

  const admin = await prisma.user.upsert({
    where:  { email: "admin@taller.com" },
    update: {},
    create: { email: "admin@taller.com", password: adminPassword, name: "Admin Taller", phone: "600000001", role: Role.ADMIN },
  })

  const client = await prisma.user.upsert({
    where:  { email: "cliente@example.com" },
    update: {},
    create: { email: "cliente@example.com", password: clientPassword, name: "Carlos Garcia", phone: "600000002", role: Role.CLIENT },
  })

  console.log("Users:", admin.email, client.email)

  // Vehicle
  const vehicle = await prisma.vehicle.upsert({
    where:  { licensePlate: "1234ABC" },
    update: {},
    create: { userId: client.id, brand: "Seat", model: "Ibiza", year: 2019, licensePlate: "1234ABC", fuelType: FuelType.GASOLINE, mileage: 52300 },
  })

  console.log("Vehicle:", vehicle.licensePlate)

  // Service Categories
  const catMant = await prisma.serviceCategory.upsert({ where: { name: "Mantenimiento" }, update: {}, create: { name: "Mantenimiento", icon: "Wrench" } })
  const catFren = await prisma.serviceCategory.upsert({ where: { name: "Frenos" },       update: {}, create: { name: "Frenos",        icon: "CircleAlert" } })
  const catNeum = await prisma.serviceCategory.upsert({ where: { name: "Neumaticos" },   update: {}, create: { name: "Neumaticos",    icon: "Circle" } })
  const catRev  = await prisma.serviceCategory.upsert({ where: { name: "Revision" },     update: {}, create: { name: "Revision",      icon: "ClipboardCheck" } })

  console.log("Categories done")

  // Services (upsert by name)
  async function upsertService(data: { categoryId: string; name: string; description: string; price: number; durationMin: number }) {
    const existing = await prisma.service.findFirst({ where: { name: data.name } })
    return prisma.service.upsert({ where: { id: existing?.id ?? "new" }, update: {}, create: data })
  }

  const sAceite   = await upsertService({ categoryId: catMant.id, name: "Cambio de aceite y filtro",       description: "Sustitucion del aceite del motor y filtro.",                     price: 49.9,  durationMin: 30  })
  const sFiltroA  = await upsertService({ categoryId: catMant.id, name: "Cambio filtro de aire",           description: "Sustitucion del filtro de aire.",                                price: 29.9,  durationMin: 20  })
  const sMantComp = await upsertService({ categoryId: catMant.id, name: "Mantenimiento completo",          description: "Aceite, filtro de aceite, filtro de aire y revision de niveles.", price: 89.9,  durationMin: 60  })
  const sFrenDel  = await upsertService({ categoryId: catFren.id, name: "Pastillas de freno delanteras",   description: "Sustitucion pastillas eje delantero con test de frenada.",        price: 89.9,  durationMin: 60  })
  const sFrenTras = await upsertService({ categoryId: catFren.id, name: "Pastillas de freno traseras",     description: "Sustitucion pastillas eje trasero con test de frenada.",          price: 79.9,  durationMin: 60  })
  const sFrenComp = await upsertService({ categoryId: catFren.id, name: "Pastillas 4 ruedas + discos",     description: "Renovacion completa del sistema de frenada.",                      price: 219.9, durationMin: 120 })
  const sNeum2    = await upsertService({ categoryId: catNeum.id, name: "Cambio 2 neumaticos",             description: "Desmontaje, montaje y equilibrado 2 neumaticos (sin neumatico).", price: 39.9,  durationMin: 30  })
  const sNeum4    = await upsertService({ categoryId: catNeum.id, name: "Cambio 4 neumaticos",             description: "Desmontaje, montaje y equilibrado 4 neumaticos (sin neumatico).", price: 69.9,  durationMin: 60  })
  const sEq       = await upsertService({ categoryId: catNeum.id, name: "Equilibrado y alineacion",        description: "Equilibrado 4 ruedas y correccion de alineacion.",                 price: 49.9,  durationMin: 45  })
  const sITV      = await upsertService({ categoryId: catRev.id,  name: "Revision pre-ITV",               description: "Inspeccion de 50 puntos para pasar la ITV.",                      price: 59.9,  durationMin: 60  })
  const sAire     = await upsertService({ categoryId: catRev.id,  name: "Revision de aire acondicionado", description: "Comprobacion, recarga y desinfeccion del climatizador.",            price: 79.9,  durationMin: 45  })
  const sBateria  = await upsertService({ categoryId: catRev.id,  name: "Revision de bateria",            description: "Test de carga y diagnostico de bateria y arranque.",               price: 19.9,  durationMin: 20  })

  console.log("Services done")

  // Delete existing appointments for this vehicle (clean re-seed)
  await prisma.appointment.deleteMany({ where: { vehicleId: vehicle.id } })

  type ApptData = { scheduledAt: Date; serviceId: string; status: AppointmentStatus; adminNotes?: string }

  const history: ApptData[] = [
    {
      scheduledAt: daysAgo(1080, 10, 0),
      serviceId:   sITV.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Primera revision pre-ITV. Vehiculo en buen estado general. Km entrada: 18.000.",
    },
    {
      scheduledAt: daysAgo(900, 9, 0),
      serviceId:   sAceite.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Cambio aceite 5W-30. Sin anomalias. Km entrada: 24.000.",
    },
    {
      scheduledAt: daysAgo(810, 11, 0),
      serviceId:   sFiltroA.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Sustitucion filtro de aire. Km entrada: 27.500.",
    },
    {
      scheduledAt: daysAgo(720, 9, 30),
      serviceId:   sMantComp.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Cambio aceite 5W-30, filtro aceite y filtro aire. Revision niveles completa. Ligero consumo de aceite detectado, se recomienda vigilar en proxima visita. Km entrada: 32.000.",
    },
    {
      scheduledAt: daysAgo(540, 10, 0),
      serviceId:   sFrenDel.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Sustitucion pastillas Brembo eje delantero. Discos en buen estado, vida util estimada 20.000 km. Test de frenada correcto post-intervencion. Km entrada: 37.500.",
    },
    {
      scheduledAt: daysAgo(420, 11, 0),
      serviceId:   sITV.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Inspeccion 50 puntos superada. Ajuste luces posicion trasera y relleno liquido de frenos. Vehiculo apto para ITV sin observaciones graves. Km entrada: 40.200.",
    },
    {
      scheduledAt: daysAgo(365, 9, 0),
      serviceId:   sAceite.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Cambio aceite 5W-30 sintetico. Filtro aceite sustituido. Sin anomalias. Consumo aceite normalizado respecto a visita anterior. Km entrada: 43.100.",
    },
    {
      scheduledAt: daysAgo(300, 12, 30),
      serviceId:   sNeum4.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Montaje y equilibrado 4 neumaticos Michelin Energy Saver+ 195/65R15 aportados por cliente. Presiones 2.2 bar. Valvulas nuevas incluidas. Km entrada: 44.800.",
    },
    {
      scheduledAt: daysAgo(240, 10, 30),
      serviceId:   sAire.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Recarga gas R134a (350g). Sin fugas. Filtro habitaculo sustituido. Temperatura salida rejillas: 4C. Desinfeccion con ozono. Km entrada: 46.500.",
    },
    {
      scheduledAt: daysAgo(120, 9, 0),
      serviceId:   sMantComp.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Mantenimiento anual: aceite Castrol Edge 5W-30 (4.2L), filtro aceite, filtro aire. Correas auxiliares revisadas, en buen estado. Proximo mantenimiento en 15.000 km. Km entrada: 49.700.",
    },
    {
      scheduledAt: daysAgo(42, 11, 0),
      serviceId:   sFrenTras.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Cliente reporta chirrido al frenar. Sustitucion pastillas eje trasero (desgaste 10%). Discos traseros con marcas superficiales dentro de tolerancia. Guias lubricadas. Km entrada: 51.200.",
    },
    {
      scheduledAt: daysAgo(14, 10, 0),
      serviceId:   sBateria.id,
      status:      AppointmentStatus.COMPLETED,
      adminNotes:  "Test de carga: bateria al 72% (minimo 80%). Se recomienda sustitucion preventiva antes de invierno. Bornes limpios. Alternador ok: 14.2V. Km entrada: 52.100.",
    },
    {
      scheduledAt: daysFuture(7, 10, 0),
      serviceId:   sAceite.id,
      status:      AppointmentStatus.CONFIRMED,
    },
    {
      scheduledAt: daysFuture(21, 11, 30),
      serviceId:   sITV.id,
      status:      AppointmentStatus.PENDING,
    },
  ]

  for (const appt of history) {
    await prisma.appointment.create({
      data: {
        clientId:    client.id,
        vehicleId:   vehicle.id,
        serviceId:   appt.serviceId,
        scheduledAt: appt.scheduledAt,
        status:      appt.status,
        adminNotes:  appt.adminNotes,
      },
    })
  }

  const completed = history.filter(a => a.status === AppointmentStatus.COMPLETED).length
  console.log("Appointments:", history.length, "total,", completed, "completed, 1 upcoming")
  console.log("Seed completed!")
  console.log("Admin:   admin@taller.com    / admin1234")
  console.log("Cliente: cliente@example.com / cliente1234")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
