// Zyrix Bot © Axelix09
import { tarjeta, duracion } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['diagnostico', 'devinfo'],
  reaccion: '🩺',
  ...OWNER,
  descripcion: 'diagnóstico técnico de conexión y proceso',
  ejecutar: (m) => {
    const memoria = process.memoryUsage()
    const creds = sock.auth?.state?.creds || {}
    return m.reply(tarjeta('Diagnóstico del bot', [
      `🔌 Conexión: ${sock.connectionState?.connection || 'desconocida'}`,
      `🔐 Sesión registrada: ${creds.registered ? 'sí' : 'no'}`,
      `📱 Usuario: ${creds.me?.id || 'sin vincular'}`,
      `⏱️ Proceso: ${duracion(process.uptime() * 1000)}`,
      `🧠 RAM: ${(memoria.rss / 1048576).toFixed(1)} MB`,
      `🟢 Node: ${process.version}`,
      `📦 Plataforma: ${process.platform}/${process.arch}`
    ]))
  }
}
