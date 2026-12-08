// Zyrix Bot © Axelix09
import { actividad } from '../../src/actividad.js'
import { arroba, negrita, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { SOLO_ADMIN, jidLimpio, esBot } from './_moderacion.js'

const DIA = 86400000

export default {
  nombres: ['fantasmas', 'inactivos'],
  reaccion: '👻',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'miembros sin actividad',
  uso: 'fantasmas [días]',
  ejecutar: async (m) => {
    const dias = Math.min(Math.max(parseInt(m.args[0]) || 7, 1), 365)
    const datos = actividad.datos[m.chat]
    if (!datos) return m.reply(chica('Todavía no tengo datos de actividad en este grupo.'))
    const limite = Date.now() - dias * DIA
    const meta = await m.group()
    const ids = meta.participants
      .filter((p) => !esBot(p.id) && !((datos.u[jidLimpio(p.id)]?.[1] || 0) > limite))
      .map((p) => p.id)
    const aviso = Date.now() - datos.desde < dias * DIA ? `\n${cursiva(chica(`Ojo: solo llevo registro desde ${new Date(datos.desde).toLocaleDateString('es-AR')}.`))}` : ''
    if (!ids.length) return m.reply(`${chica(`Nadie lleva más de ${dias} días sin escribir`)} 🎉${aviso}`)
    return m.say(`👻 ${negrita(fuenteTitulo(`Sin escribir hace ${dias}+ días (${ids.length})`))}\n\n${ids.slice(0, 40).map(arroba).join(' ')}${ids.length > 40 ? `\n${chica(`… y ${ids.length - 40} más`)}` : ''}${aviso}`, { mentions: ids.slice(0, 40) })
  }
}