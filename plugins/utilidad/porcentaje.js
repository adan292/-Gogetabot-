// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['porcentaje', 'porc'],
  reaccion: '💯',
  ...CAT,
  descripcion: 'calcula porcentajes',
  uso: 'porcentaje 20 de 150',
  ejecutar: (m) => {
    const args = m.args.map((x) => x.toLowerCase().replace(',', '.'))
    const conector = args.length === 2 ? 'de' : args[1]
    const x = parseFloat(args[0])
    const y = parseFloat(args.length === 2 ? args[1] : args[2])
    const uso = 'Uso: porcentaje 20 de 150\n_O al revés: porcentaje 30 sobre 150 (qué porcentaje es 30 de 150)._'
    if (!Number.isFinite(x) || !Number.isFinite(y)) return m.reply(uso)
    if (conector === 'de') return m.reply(`➗ El ${negrita(`${x}%`)} de ${y} es ${negrita(+((x * y) / 100).toFixed(4))}`)
    if (conector === 'sobre' && y !== 0) return m.reply(`➗ ${x} es el ${negrita(`${+((x / y) * 100).toFixed(2)}%`)} de ${y}`)
    return m.reply(uso)
  }
}
