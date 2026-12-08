// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'
import { analizar, origen, limpiar, aTexto, enviarCodigo, fallo } from './_payload.js'

export default {
  nombres: ['limpio', 'depurado'],
  reaccion: '🧼',
  ...OWNER,
  descripcion: 'payload de un mensaje sin la cita ni el messageSecret (y lo puede reenviar)',
  uso: 'limpio (respondé) · limpio -id <id> · limpio -message · limpio -relay',
  ejecutar: async (m) => {
    try {
      const opciones = analizar(m)
      if (opciones.sobran.length) return m.reply(`No conozco esa opción: ${opciones.sobran.join(' ')}\n> Uso: limpio (respondé) · limpio -id <id> · limpio -message · limpio -relay · limpio -snip`)
      const evento = origen(m, opciones)
      const cuerpo = limpiar(evento)
      const salida = opciones.soloMensaje ? cuerpo.message : cuerpo

      if (opciones.relay) {
        await sock.sendMessage(m.chat, cuerpo.message)
      }

      return enviarCodigo(m, aTexto(salida), `limpio-${String(evento?.key?.id || 'mensaje').slice(0, 12)}`, { forzarArchivo: opciones.snip })
    } catch (error) {
      return fallo(m, error)
    }
  }
}
