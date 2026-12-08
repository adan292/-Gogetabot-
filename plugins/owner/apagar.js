// Zyrix Bot © Axelix09
import { OWNER } from './_control.js'

export default {
  nombres: ['apagar'],
  reaccion: '🔌',
  ...OWNER,
  descripcion: 'apaga el bot',
  ejecutar: async (m) => {
    await m.reply('🔌 Apagando...')
    process.kill(process.pid, 'SIGINT')
  }
}
