// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { arroba, tarjeta, negrita } from '../../src/ui.js'
import { objetivo, miembro } from '../../src/util.js'
import { cfg } from '../../src/contexto.js'
import { SOLO_GRUPO, jidLimpio } from './_moderacion.js'

export default {
  nombres: ['warns', 'advertencias'],
  reaccion: '⚠️',
  ...SOLO_GRUPO,
  categoria: 'moderacion',
  descripcion: 'ver advertencias del grupo o de alguien',
  uso: 'warns [@user]',
  ejecutar: async (m) => {
    const a = grupo(m.chat)
    const max = a.maxWarns || cfg.advertenciasMax
    const warns = a.warns || {}
    const quien = objetivo(m)
    if (quien) {
      const q = await miembro(m, quien)
      const n = (q && warns[jidLimpio(q.jid)]) || 0
      return m.say(`⚠️ ${arroba(quien)} tiene ${negrita(`${n}/${max}`)} advertencias.`, { mentions: [quien] })
    }
    const filas = Object.entries(warns).sort((x, y) => y[1] - x[1]).slice(0, 25)
    if (!filas.length) return m.reply('Nadie tiene advertencias 🎉')
    return m.say(`${tarjeta(`Advertencias (máx. ${max})`, filas.map(([jid, n]) => `• ${arroba(jid)}: ${n}`))}`, { mentions: filas.map(([jid]) => jid) })
  }
}
