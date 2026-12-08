// Zyrix Bot © Axelix09
import { ajustes, marcar } from '../../src/global.js'
import { objetivo, esBot } from '../../src/util.js'
import { arroba } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { OWNER, idsDe } from './_sistema.js'

export default {
  nombres: ['banusuario', 'banuser'],
  reaccion: '🔨',
  ...OWNER,
  descripcion: 'bloquea a un usuario en todo el bot',
  uso: 'banusuario @user',
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: banusuario @user (o número)')
    if (bot.isOwner({ sender: quien }) || esBot(sock, quien)) return m.reply('A ese no 😅')
    const ids = idsDe(quien)
    if (ids.every((id) => ajustes.negros.includes(id))) return m.reply('Ya estaba en la lista negra.')
    ajustes.negros = [...new Set([...ajustes.negros, ...ids])]
    marcar()
    return m.say(`⛔ ${arroba(quien)} ya no puede usar el bot.`, { mentions: [quien] })
  }
}
