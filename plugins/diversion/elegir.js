// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'

export default {
  nombres: ['elegir'],
  reaccion: '🤷',
  descripcion: 'elige entre opciones',
  uso: 'elegir a | b | c',
  categoria: 'diversion',
  ejecutar: (m) => {
    const ops = m.argText.split(/[|,]/).map((s) => s.trim()).filter(Boolean)
    if (ops.length < 2) return m.reply('Uso: elegir pizza | sushi | empanadas')
    return m.reply(`🤔 Me quedo con *${azar(ops)}*`)
  }
}
