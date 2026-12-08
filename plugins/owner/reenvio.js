// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'
import { analizar, origen, fallo } from './_payload.js'

const jid = (valor) => {
  const limpio = String(valor || '').trim()
  if (!limpio) return null
  if (limpio.includes('@')) return limpio
  const soloDigitos = limpio.replace(/\D/g, '')
  return soloDigitos ? `${soloDigitos}@s.whatsapp.net` : null
}

export default {
  nombres: ['reenvio', 'remitir', 'pasar'],
  reaccion: '↪️',
  ...OWNER,
  descripcion: 'reenvía un mensaje (respondido, por id o a otro chat)',
  uso: 'reenvio (respondé) · reenvio -id <id> · reenvio to[51999…]',
  ejecutar: async (m) => {
    try {
      const opciones = analizar(m)
      if (opciones.sobran.length) return m.reply(`No conozco esa opción: ${opciones.sobran.join(' ')}\n> Uso: reenvio (respondé) · reenvio -id <id> · reenvio to[51999…]`)
      const destino = opciones.to ? jid(opciones.to) : m.chat
      if (!destino) return m.reply('El destino no me sirve: pasá un número o un jid completo en to[…].')
      const evento = origen(m, opciones)
      await sock.forward(destino, evento)
      return m.reply(`↪️ Reenviado a ${destino}`)
    } catch (error) {
      return fallo(m, error)
    }
  }
}
