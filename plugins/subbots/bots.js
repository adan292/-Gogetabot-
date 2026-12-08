// Zyrix Bot © Axelix09
import { listarSesiones, totalActivos, limiteActivos, subbotsHabilitados } from '../../src/subbots.js'
import { bot } from '../../src/contexto.js'
import { SUB } from './_control.js'

export default {
  nombres: ['bots', 'subbotslista'],
  reaccion: '🤖',
  descripcion: 'lista los sub-bots del bot principal',
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    const prefijo = bot.config?.prefijos?.[0] || '%'
    const sesiones = listarSesiones()
    if (!sesiones.length) {
      return m.reply(`ℹ️ *SIN SUB-BOTS*\n\n> No hay ninguna sesión de sub-bot en este servidor.\n> Usá *${prefijo}code* para crear el tuyo.`)
    }
    const lineas = sesiones.map((s, i) => {
      const estado = s.activo ? '🟢 activo' : s.pausado ? '⏸️ pausado' : s.conSesion ? '⚪ guardado' : '🆕 sin vincular'
      const dueno = s.dueno && s.dueno !== s.numero ? ` · dueño +${s.dueno}` : ''
      return `> *${i + 1}.* wa.me/${s.numero} — ${estado}${dueno}`
    })
    return m.reply(
      `🤖 *SUB-BOTS*\n\n> 📊 *Activos:* ${totalActivos()} de ${limiteActivos()}\n> 🔌 *Sistema:* ${subbotsHabilitados() ? 'habilitado' : 'desactivado por el dueño'}\n\n${lineas.join('\n')}\n\n> Usá *${prefijo}code* para alojar el tuyo.`
    )
  }
}
