// Zyrix Bot © Axelix09
import { actividad } from '../../src/actividad.js'
import { sock } from '../../src/contexto.js'
import { arroba, negrita, duracion, chica } from '../../src/ui.js'
import { identidad, objetivo, usuario } from '../../src/util.js'

export default {
  nombres: ['rango', 'miactividad'],
  reaccion: '📊',
  soloGrupo: true,
  categoria: 'grupos',
  descripcion: 'tu puesto y tus mensajes en el grupo (o los de alguien)',
  uso: 'rango [@user]',
  ejecutar: async (m) => {
    const quien = objetivo(m) || m.sender
    const datos = actividad.datos[m.chat]
    const filas = Object.entries(datos?.u || {}).sort((a, b) => b[1][0] - a[1][0])
    if (!filas.length) return m.reply(chica('Todavía no tengo datos de actividad en este grupo.'))
    const ids = new Set([usuario(quien), identidad(sock, quien)])
    const puesto = filas.findIndex(([jid]) => ids.has(usuario(jid)) || ids.has(identidad(sock, jid)))
    if (puesto === -1) return m.say(`${arroba(quien)} ${chica('todavía no tiene mensajes registrados acá.')}`, { mentions: [quien] })
    const [n, ultimo] = filas[puesto][1]
    const suma = filas.reduce((acc, [, [c]]) => acc + c, 0)
    return m.say(`🏅 ${negrita(arroba(quien))}\n${chica('Puesto')} ${negrita(`${puesto + 1} ${chica('de')} ${filas.length}`)} · ${n} ${chica(n === 1 ? 'mensaje' : 'mensajes')} (${Math.round((n / suma) * 100)}% ${chica('del total')})\n${chica(`Último mensaje: hace ${duracion(Date.now() - ultimo)}`)}`, { mentions: [quien] })
  }
}