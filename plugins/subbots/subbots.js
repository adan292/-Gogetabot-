// Zyrix Bot © Axelix09
import { subbotsHabilitados, pausarTodos, arranqueAutomatico, totalActivos, limiteActivos } from '../../src/subbots.js'
import { ajustes, marcar } from '../../src/subbot-datos.js'
import { SUB } from './_control.js'

export default {
  nombres: ['subbots'],
  reaccion: '🤖',
  descripcion: 'enciende o apaga el sistema de sub-bots para todo el bot',
  uso: 'on | off',
  soloDueno: true,
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    if (m.sock.isSubBot) return m.reply('👤 Este comando va en el bot principal.')
    const accion = String(m.args[0] || '').toLowerCase()

    if (accion === 'off') {
      if (!subbotsHabilitados()) return m.reply('ℹ️ El sistema de sub-bots ya estaba desactivado.')
      ajustes.activado = false
      marcar()
      const total = await pausarTodos()
      return m.reply(`🚫 *SUB-BOTS DESACTIVADOS*\n\n> Nadie puede crear sub-bots hasta que lo vuelvas a encender.\n> Se pausaron *${total}* sub-bot(s) activos.`)
    }

    if (accion === 'on') {
      if (subbotsHabilitados()) {
        return m.reply(`✅ *SUB-BOTS ACTIVOS*\n\n> El sistema ya está encendido con *${totalActivos()}/${limiteActivos()}* instancias en uso.`)
      }
      ajustes.activado = true
      marcar()
      await arranqueAutomatico()
      return m.reply(`✅ *SUB-BOTS ACTIVADOS*\n\n> El sistema quedó encendido con tope de *${limiteActivos()}* instancias.\n> Tus usuarios ya pueden usar *%code*.`)
    }

    return m.reply(`⚙️ *SISTEMA DE SUB-BOTS*\n\n> Estado: *${subbotsHabilitados() ? 'activado' : 'desactivado'}*\n> Tope de instancias: *${limiteActivos()}*\n> Activos ahora: *${totalActivos()}*\n\n> *%subbots on* — encender todo\n> *%subbots off* — apagar todo y bloquear nuevos`)
  }
}
