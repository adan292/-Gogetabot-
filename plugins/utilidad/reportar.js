// Zyrix Bot © Axelix09
import { negrita, recortar, chica, fuenteTitulo } from '../../src/ui.js'
import { sock, cfg } from '../../src/contexto.js'
import { CAT, noop } from './_extras.js'

export default {
  nombres: ['reportar', 'sugerir'],
  ...CAT,
  descripcion: 'envía un reporte o sugerencia al dueño',
  uso: 'reportar texto',
  espera: 60,
  ejecutar: async (m) => {
    if (m.argText.length < 5) return m.reply('Uso: reportar contame el problema o la idea')
    const texto = `📨 ${negrita(fuenteTitulo('Mensaje de usuario'))}\n${chica('De:')} wa.me/${m.number}\n${chica('Chat:')} ${m.chat}\n\n${recortar(m.argText, 800)}`
    await Promise.all(cfg.duenos.map((n) => sock.sendText(`${n}@s.whatsapp.net`, texto).catch(noop)))
    return m.reply(`✅ ${chica('Se lo mandé al dueño. ¡Gracias!')}`)
  }
}