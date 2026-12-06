// Zyrix Bot © Axelix09
import { cambiar, todos } from '../../src/settings.js'
import { bot, sock, g } from '../../src/contexto.js'

const noop = () => {}

let barrido

export default {
  preparar: () => {
    if (!sock.zyrixPrincipal) return
    barrido = setInterval(async () => {
      const ahora = Date.now()
      for (const [jid, a] of todos()) {
        if (!a.reabrir || a.reabrir > ahora) continue
        const ok = await g.everyoneTalks(jid).then(() => true).catch(() => false)
        if (!ok) continue
        cambiar(jid, 'reabrir', undefined)
        await sock.sendText(jid, '🔓 Se cumplió el tiempo: el grupo se abrió de nuevo.').catch(noop)
      }
    }, bot.config.barridoMs ?? 15000)
    barrido.unref?.()
  },
  limpiar: () => clearInterval(barrido)
}
