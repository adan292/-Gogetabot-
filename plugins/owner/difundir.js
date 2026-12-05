// Zyrix Bot © Axelix09
import { dormir } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['difundir', 'bc'],
  ...OWNER,
  descripcion: 'envía un aviso a todos los grupos',
  uso: 'difundir texto',
  ejecutar: async (m) => {
    const texto = m.argText || m.getQuoted?.()?.text
    if (!texto) return m.reply('Uso: difundir texto (o respondé a un mensaje)')
    const todos = await sock.groups.all()
    const ids = (Array.isArray(todos) ? todos : Object.values(todos)).map((x) => x.id)
    await m.reply(`📣 Enviando a ${ids.length} grupos (con pausa para evitar bloqueos)...`)
    let enviados = 0
    for (const id of ids) {
      if (await sock.sendText(id, `📢 ${negrita('Aviso del dueño')}\n\n${texto}`).then(() => true).catch(() => false)) enviados++
      await dormir(1500)
    }
    await m.reply(`✅ Enviado a ${enviados} de ${ids.length} grupos.`)
  }
}
