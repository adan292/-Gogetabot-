// Zyrix Bot © Axelix09
import { OWNER } from './_avanzado.js'
import { analizar, origen, nodosDe, aTexto, enviarCodigo, fallo } from './_payload.js'

const USO = 'nodos (respondé) · nodos -id <id> · nodos -snip'

export default {
  nombres: ['nodos', 'extras', 'adjuntos'],
  reaccion: '🧩',
  ...OWNER,
  descripcion: 'nodos extra de un mensaje: messageSecret, messageContextInfo y contextInfo',
  uso: USO,
  ejecutar: async (m) => {
    try {
      const opciones = analizar(m)
      if (opciones.sobran.length) return m.reply(`No conozco esa opción: ${opciones.sobran.join(' ')}\n> Uso: ${USO}`)
      if (opciones.relay || opciones.notifier) return m.reply(`nodos no usa -relay ni -notifier.\n> Uso: ${USO}`)

      const evento = opciones.id || m.quoted ? origen(m, opciones) : m.event
      const nodos = nodosDe(evento)
      if (!Object.keys(nodos).length) return m.reply('No encontré nodos extra en ese mensaje: no tiene messageSecret ni contextInfo.')

      const salida = opciones.soloMensaje ? nodos : { key: evento?.key, nodos }
      return enviarCodigo(m, aTexto(salida), `nodos-${String(evento?.key?.id || 'mensaje').slice(0, 12)}`, { forzarArchivo: opciones.snip })
    } catch (error) {
      return fallo(m, error)
    }
  }
}
