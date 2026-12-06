// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { arroba, chica } from '../../src/ui.js'
import { bot, g } from '../../src/contexto.js'

const LINK = /chat\.whatsapp\.com\/[A-Za-z0-9]{10,}/i

const ENLACE = /(https?:\/\/|www\.)\S+/i

export default {
  escuchar: [
    {
      patron: (m) => {
        if (!m.isGroup) return null
        const a = grupo(m.chat)
        const t = m.text || ''
        if (a.antienlaces && ENLACE.test(t)) return 'enlaces'
        if (a.antilink && LINK.test(t)) return 'grupos'
        return null
      },
      ejecutar: async (m) => {
        if (bot.isOwner(m) || (await m.isAdmin())) return
        if (!(await m.isBotAdmin())) return
        await m.delete().catch(() => {})
        const motivo = m.match === 'enlaces' ? 'no se permiten enlaces en este grupo.' : 'no se permiten links de otros grupos.'
        const ok = await g.kick(m.chat, m.sender).then(() => true).catch(() => false)
        await m.say(`🚫 ${arroba(m.sender)} ${chica(`${motivo}${ok ? ' Fue expulsado.' : ''}`)}`, { mentions: [m.sender] })
      }
    }
  ]
}