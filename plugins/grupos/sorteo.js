// Zyrix Bot © Axelix09
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { azar, humanos } from '../../src/util.js'
import { bot } from '../../src/contexto.js'
import { SOLO_GRUPO } from './_info.js'

export default {
  nombres: ['sorteo'],
  reaccion: '🎉',
  ...SOLO_GRUPO,
  descripcion: 'sortea un miembro (sin admins)',
  uso: 'sorteo [premio] [admins]',
  ejecutar: async (m) => {
    const meta = await m.group()
    const incluirAdmins = /\badmins\b/i.test(m.argText || '')
    const gana = azar(humanos(bot.sock, meta).filter((p) => !p.isAdmin || incluirAdmins))?.id
    if (!gana) return m.reply(chica('No hay a quién sortear.'))
    const premio = (m.argText || '').replace(/\badmins\b/gi, '').trim()
    await m.say(`🎉 ${negrita(fuenteTitulo('Sorteo'))}${premio ? ` — ${chica(premio)}` : ''}\n\n${chica('Ganó')} ${arroba(gana)} 🏆`, { mentions: [gana] })
  }
}