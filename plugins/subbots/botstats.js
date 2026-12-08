// Zyrix Bot © Axelix09
import { statsSubBots, subbotsHabilitados } from '../../src/subbots.js'
import { duracion } from '../../src/ui.js'
import { digitos } from '../../src/subbot-registry.js'
import { SUB } from './_control.js'

const ESTADOS = {
  activo: '🟢 activo',
  vinculando: '🔗 vinculando',
  conectando: '🌐 conectando',
  pausado: '⏸️ pausado',
  guardado: '⚪ guardado',
  sinVincular: '🆕 sin vincular'
}

export default {
  nombres: ['botstats', 'statsbots'],
  reaccion: '📊',
  descripcion: 'estadísticas de los sub-bots: tiempos activos, mensajes y comandos',
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    const filas = statsSubBots()
    if (!filas.length) return m.reply('ℹ️ *SIN DATOS*\n\n> Todavía no hay ninguna sesión de sub-bot en este servidor.')

    const lineas = filas.map((s, i) => {
      const estado = s.estado === 'activo' && s.activoAhora
        ? `🟢 activo hace *${duracion(s.activoAhora)}*`
        : ESTADOS[s.estado] || s.estado
      const dueno = s.dueno && digitos(s.dueno) !== s.numero ? `\n> 👤 dueño: +${s.dueno}` : ''
      const visto = s.estado !== 'activo' && s.ultima ? `\n> 🕓 última conexión: hace ${duracion(Date.now() - s.ultima)}` : ''
      const vinculado = s.creado ? `\n> 📅 vinculado por primera vez hace ${duracion(Date.now() - s.creado)}` : ''
      return `> *${i + 1}.* wa.me/${s.numero} — ${estado}${dueno}${vinculado}${visto}\n> ⏱ conectado total: *${duracion(s.msConectado)}* · 💬 ${s.mensajes} · ⌨️ ${s.comandos}`
    })

    const activos = filas.filter((s) => s.estado === 'activo').length
    const totalMs = filas.reduce((a, s) => a + s.msConectado, 0)
    const totalMensajes = filas.reduce((a, s) => a + s.mensajes, 0)
    const totalComandos = filas.reduce((a, s) => a + s.comandos, 0)

    return m.reply(
      `📊 *ESTADÍSTICAS DE SUB-BOTS*\n\n> 🟢 Activos ahora: *${activos}* · 🗂 Sesiones: *${filas.length}*\n> 🔌 Sistema: *${subbotsHabilitados() ? 'habilitado' : 'desactivado por el dueño'}*\n> ⏱ Tiempo conectado acumulado: *${duracion(totalMs)}*\n> 💬 Mensajes procesados: *${totalMensajes}*\n> ⌨️ Comandos ejecutados: *${totalComandos}*\n\n${lineas.join('\n\n')}`
    )
  }
}
