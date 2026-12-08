// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['unirse'],
  reaccion: '🤝',
  ...OWNER,
  descripcion: 'el bot entra a un grupo con link',
  uso: 'unirse link',
  ejecutar: async (m) => {
    const codigo = /chat\.whatsapp\.com\/([A-Za-z0-9]{10,})/.exec(m.argText)?.[1]
    if (!codigo) return m.reply('Uso: unirse https://chat.whatsapp.com/xxxxxxxxxx')
    const id = await sock.groups.join(codigo).catch(() => null)
    return m.reply(id ? '✅ Listo, entré al grupo.' : 'No pude entrar: el link venció o el grupo pide aprobación.')
  }
}
