// Zyrix Bot © Axelix09
import { negrita, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { ACCIONES, MODOS } from './_acciones.js'

const bloque = (modo) =>
  Object.values(ACCIONES)
    .filter((a) => a.modo === modo)
    .map((a) => `${a.emoji} ${a.nombres[0]}`)
    .join('  ·  ')

export default {
  nombres: ['reacciones', 'reacts'],
  reaccion: '🎭',
  categoria: 'reacciones',
  descripcion: 'todas las reacciones disponibles, por modo',
  ejecutar: (m) => {
    const p = m.prefix
    const secciones = [['👥', 'con'], ['🎯', 'opcional'], ['🙋', 'solo']]
    const cuerpo = secciones.map(([icono, modo]) => `${icono} ${negrita(fuenteTitulo(MODOS[modo]))}\n${bloque(modo)}`).join('\n\n')
    return m.reply(`🎭 ${negrita(fuenteTitulo('REACCIONES'))}  ▸  ${chica(`${Object.keys(ACCIONES).length} acciones`)}\n\n${cuerpo}\n\n${cursiva(`${chica('Probá')} ${p}abrazar @user ${chica('y mirá tu historial con')} ${p}afecto`)}`)
  }
}