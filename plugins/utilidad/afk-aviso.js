// Zyrix Bot © Axelix09
import { ficha, marcar } from '../../src/economia.js'
import { duracion } from '../../src/ui.js'
import { identidad } from '../../src/util.js'
import { bot, sock } from '../../src/contexto.js'
import { noop, ausentes } from './_extras.js'

export default {
  preparar: () => {
    bot.use(async (m, next) => {
      if (!ausentes.size) return next()
      const propio = identidad(sock, m.sender)
      if (ausentes.has(propio) && bot.parse(m.text)?.name !== 'afk') {
        const f = ficha(propio)
        const afk = f.afk
        delete f.afk
        ausentes.delete(propio)
        marcar()
        if (afk) m.reply(`👋 ¡Volviste! Estuviste AFK ${duracion(Date.now() - afk.desde)}.`).catch(noop)
      }
      if (m.isGroup) {
        const citados = [...new Set([...(m.mentions || []), m.quoted?.sender].filter(Boolean))]
        const avisados = new Set()
        for (const jid of citados) {
          const id = identidad(sock, jid)
          if (!ausentes.has(id) || avisados.has(id)) continue
          const afk = ficha(id).afk
          if (!afk) {
            ausentes.delete(id)
            continue
          }
          avisados.add(id)
          sock.sendText(m.chat, `💤 @${jid.split('@')[0].split(':')[0]} está AFK hace ${duracion(Date.now() - afk.desde)}${afk.motivo ? `: ${afk.motivo}` : ''}`, { mentions: [jid], quoted: m.event }).catch(noop)
        }
      }
      return next()
    })
  }
}