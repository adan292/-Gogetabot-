// Zyrix Bot © Axelix09
import { exec as ejecutarShell } from 'node:child_process'
import { promisify } from 'node:util'
import { OWNER, LIMITE_SALIDA, salida } from './_avanzado.js'

const execShell = promisify(ejecutarShell)

export default {
  nombres: ['exec', 'sh', 'shell'],
  reaccion: '💻',
  ...OWNER,
  descripcion: 'ejecuta un comando del sistema (solo dueño)',
  uso: 'exec comando',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: exec comando')
    try {
      const { stdout, stderr } = await execShell(m.argText, {
        cwd: process.cwd(),
        timeout: 15000,
        maxBuffer: 64 * 1024,
        shell: '/bin/sh'
      })
      const resultado = stdout || stderr || '(comando ejecutado sin salida)'
      return m.reply(`🖥️ ${resultado.length > LIMITE_SALIDA ? `${salida(resultado)}…` : resultado}`)
    } catch (error) {
      const resultado = [error.stdout, error.stderr, error.message].filter(Boolean).join('\n')
      return m.reply(`❌ exec falló:\n${salida(resultado)}`)
    }
  }
}
