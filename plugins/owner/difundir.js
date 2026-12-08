// Zyrix Bot © Axelix09
import { dormir, listaGrupos } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['difundir', 'bc'],
  reaccion: '📣',
  ...OWNER,
  descripcion: 'envía un aviso a todos los grupos',
  uso: 'difundir texto',
  ejecutar: async (m) => {
    const texto = m.argText || m.getQuoted?.()?.text
    if (!texto) return m.reply('Uso: difundir texto (o respondé a un mensaje)')
    let ids
    try {
      ids = (await listaGrupos(sock)).map((x) => x.id).filter(Boolean)
    } catch (e) {
      return m.reply(`⚠️ No pude listar los grupos: ${e?.message || e}`)
    }
    if (!ids.length) return m.reply('No tengo grupos para difundir.')
    await m.reply(`📣 Enviando a ${ids.length} grupos (con pausa para evitar bloqueos)...`)
    let enviados = 0
    for (const id of ids) {
      if (await sock.sendText(id, `📢 ${negrita('Aviso del dueño')}\n\n${texto}`).then(() => true).catch(() => false)) enviados++
      await dormir(1500)
    }
    await m.reply(`✅ Enviado a ${enviados} de ${ids.length} grupos.`)
  }
}
