// Zyrix Bot © Axelix09
import { OWNER } from './_avanzado.js'
import { analizar, origen, aTexto, enviarCodigo, fallo } from './_payload.js'

export default {
  nombres: ['crudo', 'volcado', 'payload'],
  reaccion: '🝐',
  ...OWNER,
  descripcion: 'muestra el payload crudo de un mensaje',
  uso: 'crudo (respondé) · crudo -id <id> · crudo -snip',
  ejecutar: async (m) => {
    try {
      const opciones = analizar(m)
      if (opciones.sobran.length) return m.reply(`No conozco esa opción: ${opciones.sobran.join(' ')}\n> Uso: crudo (respondé) · crudo -id <id> · crudo -snip`)
      const evento = opciones.id || m.quoted ? origen(m, opciones) : m.event
      const nombre = `payload-${String(evento?.key?.id || 'mensaje').slice(0, 12)}`
      return enviarCodigo(m, aTexto(evento), nombre, { forzarArchivo: opciones.snip })
    } catch (error) {
      return fallo(m, error)
    }
  }
}
