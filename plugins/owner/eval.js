// Zyrix Bot © Axelix09
import { inspect } from 'node:util'
import { bot, sock } from '../../src/contexto.js'
import { OWNER, salida } from './_avanzado.js'

export default {
  nombres: ['eval', 'ev'],
  reaccion: '🧪',
  ...OWNER,
  descripcion: 'evalúa JavaScript (solo dueño)',
  uso: 'eval 2 + 2',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: eval expresión o código JavaScript')
    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
      let fn
      try {
        fn = new AsyncFunction('sock', 'bot', 'm', `return (${m.argText})`)
      } catch {
        fn = new AsyncFunction('sock', 'bot', 'm', m.argText)
      }
      const resultado = await fn(sock, bot, m)
      return m.reply(`🧪 ${salida(inspect(resultado, { depth: 3, maxArrayLength: 50 }))}`)
    } catch (error) {
      return m.reply(`❌ eval falló: ${salida(error?.stack || error?.message || error)}`)
    }
  }
}
