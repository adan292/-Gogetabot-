// Zyrix Bot © Axelix09
import { actividad } from '../../src/actividad.js'
import { arroba, negrita, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { SOLO_GRUPO } from './_moderacion.js'

export default {
  nombres: ['activos'],
  reaccion: '📊',
  ...SOLO_GRUPO,
  descripcion: 'ranking de mensajes del grupo',
  ejecutar: async (m) => {
    const datos = actividad.datos[m.chat]
    const filas = Object.entries(datos?.u || {}).sort((a, b) => b[1][0] - a[1][0]).slice(0, 10)
    if (!filas.length) return m.reply(chica('Todavía no tengo datos de actividad en este grupo.'))
    const medallas = ['🥇', '🥈', '🥉']
    const texto = filas.map(([jid, [n]], i) => `${medallas[i] || `${i + 1}.`} ${arroba(jid)} — ${n} ${chica('mensajes')}`).join('\n')
    return m.say(`🔥 ${negrita(fuenteTitulo('Más activos'))}\n\n${texto}\n\n${cursiva(chica(`Desde ${new Date(datos.desde).toLocaleDateString('es-AR')}`))}`, { mentions: filas.map(([jid]) => jid) })
  }
}