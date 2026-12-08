// Zyrix Bot © Axelix09
import { errores } from '../../src/control.js'
import { tarjeta, duracion, cursiva } from '../../src/ui.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['errores'],
  reaccion: '🐛',
  ...OWNER,
  descripcion: 'últimos errores de comandos',
  ejecutar: (m) => {
    if (!errores.length) return m.reply('Sin errores recientes 🎉')
    const filas = errores.slice(-5).reverse().map((e) => `• ${e.comando} (hace ${duracion(Date.now() - e.cuando)}): ${e.mensaje}`)
    return m.reply(`${tarjeta(`Últimos errores (${errores.length})`, filas)}\n${cursiva('Se borran al reiniciar el bot')}`)
  }
}
