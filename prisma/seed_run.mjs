// Plain JS seed — runs directly with node (no tsx needed)
import Database from "better-sqlite3"
import bcrypt from "bcryptjs"

import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.resolve(__dirname, "../dev.db")
const db = new Database(dbPath)
db.pragma("journal_mode = WAL")
db.pragma("foreign_keys = ON")

console.log("DB path:", dbPath)

function now() { return new Date().toISOString() }
function daysAgo(days, hour=10, min=0) {
  const d = new Date(); d.setDate(d.getDate()-days); d.setHours(hour,min,0,0); return d.toISOString()
}
function daysFuture(days, hour=10, min=0) {
  const d = new Date(); d.setDate(d.getDate()+days); d.setHours(hour,min,0,0); return d.toISOString()
}

// ── Read existing records ─────────────────────────────────────────────────
const adminRow   = db.prepare("SELECT id FROM User WHERE email=?").get("admin@taller.com")
const clientRow  = db.prepare("SELECT id FROM User WHERE email=?").get("cliente@example.com")
const vehicleRow = db.prepare("SELECT id FROM Vehicle WHERE licensePlate=?").get("1234ABC")

if (!adminRow || !clientRow || !vehicleRow) {
  console.error("ERROR: Run the full seed first (npm run db:seed) to create users/vehicle.")
  console.error("Admin found:", !!adminRow, " Client found:", !!clientRow, " Vehicle found:", !!vehicleRow)
  process.exit(1)
}

// ── Find service IDs ───────────────────────────────────────────────────────
function svcId(name) {
  const row = db.prepare("SELECT id FROM Service WHERE name=?").get(name)
  if (!row) { console.warn("Service not found:", name); return null }
  return row.id
}

const sAceite   = svcId("Cambio de aceite y filtro")
const sMantComp = svcId("Mantenimiento completo")
const sFrenDel  = svcId("Pastillas de freno delanteras")
const sFrenTras = svcId("Pastillas de freno traseras")
const sNeum4    = svcId("Cambio 4 neumáticos (sin neumático)")
const sAire     = svcId("Revisión de aire acondicionado")
const sBateria  = svcId("Revisión de batería")
const sITV      = svcId("Revisión pre-ITV")

if ([sAceite,sMantComp,sFrenDel,sFrenTras,sNeum4,sAire,sBateria,sITV].some(x=>!x)) {
  console.error("Some services missing. Make sure db:seed ran at least once.")
  process.exit(1)
}

const vId = vehicleRow.id
const cId = clientRow.id

// ── Delete existing appointments for this vehicle ─────────────────────────
const del = db.prepare("DELETE FROM Appointment WHERE vehicleId=?").run(vId)
console.log("Deleted", del.changes, "existing appointments")

// ── Insert historical appointments ────────────────────────────────────────
const insert = db.prepare(`
  INSERT INTO Appointment (id,clientId,vehicleId,serviceId,scheduledAt,status,adminNotes,createdAt,updatedAt)
  VALUES (?,?,?,?,?,?,?,?,?)
`)

const appts = [
  { at: daysAgo(720,9,30),  svc: sMantComp, st: "COMPLETED", note: "Cambio aceite 5W-30, filtro aceite y filtro aire. Ligero consumo de aceite detectado, vigilar proxima visita. Km entrada: 32.000." },
  { at: daysAgo(540,10,0),  svc: sFrenDel,  st: "COMPLETED", note: "Sustitucion pastillas Brembo eje delantero. Discos buen estado, vida util ~20.000 km. Test frenada correcto. Km entrada: 37.500." },
  { at: daysAgo(420,11,0),  svc: sITV,      st: "COMPLETED", note: "Inspeccion 50 puntos superada. Ajuste luces posicion trasera y relleno liquido frenos. Apto ITV sin observaciones graves. Km entrada: 40.200." },
  { at: daysAgo(365,9,0),   svc: sAceite,   st: "COMPLETED", note: "Cambio aceite 5W-30 sintetico. Filtro aceite sustituido. Consumo aceite normalizado vs visita anterior. Km entrada: 43.100." },
  { at: daysAgo(300,12,30), svc: sNeum4,    st: "COMPLETED", note: "Montaje y equilibrado 4 neumaticos Michelin Energy Saver+ 195/65R15 (cliente). Presiones 2.2 bar. Valvulas nuevas. Km entrada: 44.800." },
  { at: daysAgo(240,10,30), svc: sAire,     st: "COMPLETED", note: "Recarga gas R134a (350g). Sin fugas. Filtro habitaculo sustituido. Temp salida 4C. Desinfeccion con ozono. Km entrada: 46.500." },
  { at: daysAgo(120,9,0),   svc: sMantComp, st: "COMPLETED", note: "Mantenimiento anual: aceite Castrol Edge 5W-30 (4.2L), filtro aceite, filtro aire. Correas auxiliares ok. Proximo en 15.000 km. Km entrada: 49.700." },
  { at: daysAgo(42,11,0),   svc: sFrenTras, st: "COMPLETED", note: "Cliente reporta chirrido al frenar. Sustitucion pastillas eje trasero (desgaste 10%). Discos traseros con marcas superficiales dentro de tolerancia. Guias lubricadas. Km entrada: 51.200." },
  { at: daysAgo(14,10,0),   svc: sBateria,  st: "COMPLETED", note: "Test carga: bateria al 72% (minimo 80%). Recomendacion sustitucion preventiva antes invierno. Bornes ok. Alternador 14.2V. Km entrada: 52.100." },
  { at: daysFuture(7,10,0), svc: sAceite,   st: "CONFIRMED",  note: null },
]

let count = 0
for (const a of appts) {
  const ts = now()
  insert.run(crypto.randomUUID(), cId, vId, a.svc, a.at, a.st, a.note, ts, ts)
  count++
}

console.log(`Inserted ${count} appointments (${count-1} completed + 1 upcoming)`)
console.log("Done!")
db.close()
