/**
 * Script para resetar/limpar o historico de atividade de membros (antighost)
 * Uso: npx tsx scripts/resetMemberActivity.ts
 */

import { db } from '../src/db/index.js'
import { memberActivity } from '../src/db/schema.js'
import { sql } from 'drizzle-orm'

const before = db.select({ count: sql<number>`count(*)` }).from(memberActivity).all()
console.log(`Registros de atividade antes do reset: ${before[0]?.count ?? 0}`)

const result = db.delete(memberActivity).run()
try {
  db.run(sql`DELETE FROM sqlite_sequence WHERE name = 'member_activity'`)
} catch {
  // Ignora se sqlite_sequence nao existir
}

const after = db.select({ count: sql<number>`count(*)` }).from(memberActivity).all()
console.log(`Registros apagados: ${result.changes}`)
console.log(`Registros restantes em member_activity: ${after[0]?.count ?? 0}`)
