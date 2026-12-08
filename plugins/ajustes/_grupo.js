// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { chica } from '../../src/ui.js'

export const ADMIN = { soloGrupo: true, soloAdmin: true, categoria: 'ajustes' }

export const si = (v) => (v ? `${chica('activado')} ✅` : `${chica('desactivado')} ❌`)

export const interruptor = (nombre, clave, texto, emoji = '⚙️') => ({
  nombres: nombre,
  reaccion: emoji,
  ...ADMIN,
  descripcion: `${texto[0].toLowerCase()}${texto.slice(1)} (on/off)`,
  uso: `${nombre} on|off`,
  ejecutar: (m) => {
    const v = m.args[0]?.toLowerCase()
    if (!['on', 'off'].includes(v)) return m.reply(`${chica(texto)}: *${si(grupo(m.chat)[clave])}*\n${chica('Uso:')} ${nombre} on/off`)
    cambiar(m.chat, clave, v === 'on')
    return m.reply(`${chica(texto)}: *${si(v === 'on')}*`)
  }
})