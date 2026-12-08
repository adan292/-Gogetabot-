// Zyrix Bot © Axelix09
import { arroba, negrita, fuenteTitulo } from '../../src/ui.js'
import { humanos } from '../../src/util.js'
import { bot } from '../../src/contexto.js'
import { SOLO_GRUPO } from './_info.js'

export default {
  nombres: ['todos', 'tagall'],
  reaccion: '📣',
  ...SOLO_GRUPO,
  soloAdmin: true,
  descripcion: 'menciona a todos',
  uso: 'todos [mensaje]',
  ejecutar: async (m) => {
    const meta = await m.group()
    const ids = humanos(bot.sock, meta).map((p) => p.id)
    await m.say(`📢 ${negrita(fuenteTitulo(m.argText || 'Atención'))} _(${ids.length})_\n\n${ids.map(arroba).join(' ')}`, { mentions: ids })
  }
}