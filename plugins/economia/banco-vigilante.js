// Zyrix Bot © Axelix09
import { fichas, sincronizarBanco, dinero } from '../../src/economia.js'
import { arroba, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'

const noop = () => {}

let barrido

export default {
  preparar: () => {
    if (!sock.zyrixPrincipal) return
    barrido = setInterval(async () => {
      const ahora = Date.now()
      for (const id of Object.keys(fichas)) {
        const res = sincronizarBanco(id, ahora)
        if (!res || !res.chat) continue
        const jid = `${id}@s.whatsapp.net`
        if (res.tipo === 'renovado') {
          await sock.sendText(res.chat, `🔄 ${arroba(jid)}: ${chica(`se renovó tu protección bancaria por 1h (-${dinero(res.costo)}).`)}`, { mentions: [jid] }).catch(noop)
        } else if (res.tipo === 'vencido') {
          const razon = res.autoFallido
            ? `no te alcanzó para renovar el banco. Tus ${dinero(res.monto)} volvieron a tu mano.`
            : `se acabó tu tiempo en el banco. Tus ${dinero(res.monto)} volvieron a tu mano.`
          await sock.sendText(res.chat, `⏰ ${arroba(jid)}: ${chica(razon)}`, { mentions: [jid] }).catch(noop)
        }
      }
    }, 60000)
    barrido.unref?.()
  },
  limpiar: () => clearInterval(barrido)
}