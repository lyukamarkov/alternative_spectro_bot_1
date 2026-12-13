/**
 * Comando promo -- src/modules/promo/commands/promo.ts
 *
 * Gerencia o sistema de divulgacao automatica. Apenas admins.
 *
 * Subcomandos:
 *   <prefix>promo list           -- lista todos os items com ID e status
 *   <prefix>promo toggle <id>    -- ativa/desativa um item sem remover
 *   <prefix>promo test           -- preview do proximo item nesta conversa (sem afetar ciclo)
 */

import { and, eq } from 'drizzle-orm'

import { CONTENT, type Lang } from '../../../content/index.js'
import { formatOperationalTextForPlatform } from '../../../content/platformText.js'
import type { CommandContext } from '../../../core/commands.js'
import { db } from '../../../db/index.js'
import { promoItems } from '../../../db/schema.js'
import { env } from '../../../config/env.js'

export function handlePromo(ctx: CommandContext): void {
  if (!ctx.isBotAdmin) {
    ctx.reply(
      formatOperationalTextForPlatform(
        CONTENT[ctx.lang].feedback.welcomeNoPermission,
        ctx.platform
      )
    )
    return
  }

  const sub = ctx.args[0]?.toLowerCase()

  // ------------------------------------------------------------------
  // promo list
  // ------------------------------------------------------------------
  if (!sub || sub === 'list') {
    const items = db.select().from(promoItems).all()

    if (items.length === 0) {
      ctx.reply('No promo items configured.')
      return
    }

    const lines = items.map((it) => {
      const status = it.active
        ? it.cycleSent
          ? '✅ sent'
          : '⏳ pending'
        : '🔕 off'
      return `#${it.id} [${status}] ${it.label}`
    })

    ctx.reply(
      `*Promo Items*\n\n${lines.join('\n')}\n\n` +
        `_✅ sent this cycle | ⏳ pending | 🔕 disabled_`
    )
    return
  }

  // ------------------------------------------------------------------
  // promo toggle <id>
  // ------------------------------------------------------------------
  if (sub === 'toggle') {
    const id = parseInt(ctx.args[1] ?? '', 10)
    if (isNaN(id)) {
      ctx.reply(`Usage: ${env.BOT_PREFIX}promo toggle <id>`)
      return
    }

    const item = db.select().from(promoItems).where(eq(promoItems.id, id)).get()
    if (!item) {
      ctx.reply(`Promo item #${id} not found.`)
      return
    }

    const newActive = !item.active
    db.update(promoItems)
      .set({ active: newActive, updatedAt: new Date() })
      .where(eq(promoItems.id, id))
      .run()

    ctx.reply(
      `Promo #${id} (${item.label}) is now *${newActive ? 'enabled' : 'disabled'}*.`
    )
    return
  }

  // ------------------------------------------------------------------
  // promo test -- preview do proximo item nesta conversa, sem afetar ciclo
  // ------------------------------------------------------------------
  if (sub === 'test') {
    const pending = db
      .select()
      .from(promoItems)
      .where(and(eq(promoItems.active, true), eq(promoItems.cycleSent, false)))
      .all()

    const pool =
      pending.length > 0
        ? pending
        : db.select().from(promoItems).where(eq(promoItems.active, true)).all()

    if (pool.length === 0) {
      ctx.reply('No active promo items to preview.')
      return
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)]!
    const lang = ctx.lang as Lang
    const msg = CONTENT[lang].promoMessages[chosen.label]

    if (!msg) {
      ctx.reply(`No template found for label: ${chosen.label}`)
      return
    }

    ctx.reply(`_Preview — label: ${chosen.label}_\n\n${msg}`)
    return
  }

  ctx.reply(`Usage: ${env.BOT_PREFIX}promo list | toggle <id> | test`)
}
