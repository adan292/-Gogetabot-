// Zyrix Bot © Axelix09
import { fichas, marcar } from '../../src/economia.js'
import { objetivo, identidad } from '../../src/util.js'
import { arroba } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['resetuser'],
  reaccion: '♻️',
  ...OWNER,
  descripcion: 'borra las monedas y datos de un usuario',
  uso: 'resetuser @user',
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: resetuser @user')
    const id = identidad(sock, quien)
    if (!fichas[id]) return m.reply('Esa persona no tiene datos 🤷')
    delete fichas[id]
    marcar()
    return m.say(`🧹 Reseteé los datos de ${arroba(quien)}.`, { mentions: [quien] })
  }
}
