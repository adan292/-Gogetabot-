// Zyrix Bot © Axelix09
import { ficha, marcar } from '../../src/economia.js'
import { recortar } from '../../src/ui.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { CAT, ausentes } from './_extras.js'

export default {
  nombres: ['afk'],
  reaccion: '💤',
  ...CAT,
  descripcion: 'avisa que estás ausente',
  uso: 'afk [motivo]',
  ejecutar: (m) => {
    const id = identidad(sock, m.sender)
    ficha(id).afk = { desde: Date.now(), motivo: recortar(m.argText, 100) }
    ausentes.add(id)
    marcar()
    return m.reply(`💤 Quedaste AFK${m.argText ? `: ${m.argText}` : ''}. Te aviso a los que te mencionen.`)
  }
}
