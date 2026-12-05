// Zyrix Bot © Axelix09
import { fichas } from '../../src/economia.js'
import { duracion } from '../../src/ui.js'
import { CAT, DIA, HORA, yo, libro, titulo } from './_economia.js'

const PREMIOS = [
  ['diario', 'diario', DIA],
  ['semanal', 'semanal', DIA * 7],
  ['mensual', 'mensual', DIA * 30],
  ['trabajar', 'trabajo', HORA],
  ['minar', 'minado', HORA / 3],
  ['pescar', 'pesca', HORA / 2],
  ['cazar', 'caza', HORA * 0.75],
  ['robar', 'robo', HORA / 2],
  ['limosna', 'limosna', HORA * 6]
]

export default {
  nombres: ['tiempos', 'cooldowns'],
  ...CAT,
  descripcion: 'qué premios ya podés cobrar y cuáles todavía no',
  ejecutar: (m) => {
    const f = fichas[yo(m)] || {}
    const estados = PREMIOS.map(([nombre, clave, ms]) => [nombre, (f[clave] || 0) + ms - Date.now()])
    const listos = estados.filter(([, faltan]) => faltan <= 0).length
    const filas = estados.map(([nombre, faltan]) => [nombre, faltan > 0 ? duracion(faltan) : 'LISTO'])
    return m.reply(`${libro(titulo('⏱️', 'TUS TIEMPOS', `${listos} de ${PREMIOS.length} listos`), filas)}`)
  }
}
