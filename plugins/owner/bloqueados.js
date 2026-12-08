// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['bloqueados'],
  reaccion: '🚫',
  ...OWNER,
  descripcion: 'contactos que el bot tiene bloqueados',
  ejecutar: async (m) => {
    const lista = await sock.fetchBlocklist().catch(() => [])
    if (!lista.length) return m.reply('No tengo a nadie bloqueado 🙂')
    await m.reply(tarjeta(`Bloqueados (${lista.length})`, lista.slice(0, 30).map((j) => `• ${String(j).split('@')[0]}`)))
  }
}
