// Zyrix Bot © Axelix09
import { fichas, enfriamientoDe } from '../../src/economia.js'
import { duracion } from '../../src/ui.js'
import { CAT, DIA, HORA, yo, libro, titulo, diaHoy, faltanDia } from './_economia.js'

const PREMIOS = [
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
  reaccion: '⏱️',
  ...CAT,
  descripcion: 'qué premios ya podés cobrar y cuáles todavía no',
  ejecutar: (m) => {
    const id = yo(m)
    const f = fichas[id] || {}
    const filas = PREMIOS.map(([nombre, clave, ms]) => {
      const faltan = (f[clave] || 0) + enfriamientoDe(id, ms) - Date.now()
      return [nombre, faltan > 0 ? duracion(faltan) : 'LISTO']
    })
    filas.unshift(['diario', f.diarioDia === diaHoy() ? duracion(faltanDia()) : 'LISTO'])
    const listos = filas.filter(([, estado]) => estado === 'LISTO').length
    return m.reply(`${libro(titulo('⏱️', 'TUS TIEMPOS', `${listos} de ${filas.length} listos`), filas)}`)
  }
}
