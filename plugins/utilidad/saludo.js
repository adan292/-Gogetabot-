// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'

export default {
  escuchar: [
    {
      patron: (m) => !m.isGroup && /^(hola|buenas|buen d[ií]a)\b/i.exec(m.text || ''),
      ejecutar: (m) =>
        m.reply(`¡Hola${m.pushName ? ` ${m.pushName}` : ''}! 👋 Escribí *${cfg.prefijos[0]}menu* para ver qué puedo hacer.`)
    }
  ]
}
