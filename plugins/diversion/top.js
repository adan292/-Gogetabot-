// Zyrix Bot © Axelix09
import { azar, mezclar, humanos } from '../../src/util.js'
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { bot } from '../../src/contexto.js'
import { datos } from './_social.js'

export default {
  nombres: ['top'],
  reaccion: '🏆',
  soloGrupo: true,
  descripcion: 'ranking al azar del grupo',
  uso: 'top [tema]',
  categoria: 'diversion',
  ejecutar: async (m) => {
    const meta = await m.group()
    const ids = mezclar(humanos(bot.sock, meta).map((p) => p.id)).slice(0, 5)
    if (!ids.length) return m.reply(chica('No encontré participantes para el top.'))
    const medallas = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']
    const titulo = m.argText || azar(datos.tops)
    await m.say(`🏆 ${negrita(fuenteTitulo(`Top 5 ${titulo}`))}\n\n${ids.map((id, i) => `${medallas[i]} ${arroba(id)}`).join('\n')}`, { mentions: ids })
  }
}