// Zyrix Bot © Axelix09
import { ajustes, marcar } from '../../src/global.js'
import { objetivo } from '../../src/util.js'
import { arroba } from '../../src/ui.js'
import { OWNER, idsDe } from './_sistema.js'

export default {
  nombres: ['desbanusuario', 'unbanuser'],
  reaccion: '🔓',
  ...OWNER,
  descripcion: 'saca a alguien de la lista negra',
  uso: 'desbanusuario @user',
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: desbanusuario @user (o número)')
    const ids = idsDe(quien)
    if (!ids.some((id) => ajustes.negros.includes(id))) return m.reply('Esa persona no está en la lista negra 🤔')
    ajustes.negros = ajustes.negros.filter((id) => !ids.includes(id))
    marcar()
    return m.say(`✅ ${arroba(quien)} puede volver a usar el bot.`, { mentions: [quien] })
  }
}
