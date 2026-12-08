// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['contar'],
  reaccion: '🔢',
  ...CAT,
  descripcion: 'cuenta caracteres, palabras y líneas',
  uso: 'contar texto',
  ejecutar: (m) => {
    const t = m.argText || m.getQuoted?.()?.text
    if (!t) return m.reply('Uso: contar texto (o respondé a un mensaje)')
    return m.reply(tarjeta('Conteo', [
      `🔤 Caracteres: ${[...t].length}`,
      `✂️ Sin espacios: ${[...t.replace(/\s/g, '')].length}`,
      `📝 Palabras: ${t.trim().split(/\s+/).filter(Boolean).length}`,
      `↩️ Líneas: ${t.split('\n').length}`
    ]))
  }
}
