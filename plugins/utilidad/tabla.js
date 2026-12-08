// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['tabla', 'tablademultiplicar'],
  reaccion: '✖️',
  ...CAT,
  descripcion: 'tabla de multiplicar',
  uso: 'tabla 7',
  ejecutar: (m) => {
    const n = Number(m.args[0])
    if (!Number.isInteger(n) || Math.abs(n) > 100000) return m.reply('Uso: tabla 7\n_Un número entero entre -100000 y 100000._')
    return m.reply(`✖️ ${negrita(`Tabla del ${n}`)}\n\n${Array.from({ length: 10 }, (_, i) => `${n} × ${i + 1} = ${n * (i + 1)}`).join('\n')}`)
  }
}
