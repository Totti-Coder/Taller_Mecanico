/**
 * One-time migration script — creates the GuestAppointment table.
 * Run once from the project root: node migrate.js
 * Safe to re-run: existing tables/indexes are silently skipped.
 */

const Database = require('better-sqlite3')
const { readFileSync } = require('fs')
const { join } = require('path')

const DB_PATH   = join(__dirname, 'dev.db')
const SQL_PATH  = join(__dirname, 'prisma/migrations/20260609000000_add_guest_appointment/migration.sql')

const db  = new Database(DB_PATH)
const sql = readFileSync(SQL_PATH, 'utf8')

// Strip comment-only lines and split on semicolons
const statements = sql
  .split('\n')
  .filter(line => !line.trimStart().startsWith('--'))
  .join('\n')
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0)

let applied = 0
let skipped = 0

for (const stmt of statements) {
  try {
    db.exec(stmt + ';')
    console.log('✓', stmt.slice(0, 80).replace(/\s+/g, ' '))
    applied++
  } catch (e) {
    if (
      e.message.includes('already exists') ||
      e.message.includes('duplicate column')
    ) {
      console.log('⚠  (already exists — skipping)')
      skipped++
    } else {
      console.error('\n❌ Error on statement:', stmt)
      console.error(e.message)
      db.close()
      process.exit(1)
    }
  }
}

db.close()
console.log(`\n✅ Done — ${applied} statement(s) applied, ${skipped} skipped.`)
console.log('   The GuestAppointment table is ready. Restart the dev server.')
