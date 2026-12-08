// Zyrix Bot © Axelix09
import { SOLO_ADMIN, destino, sancionar } from './_moderacion.js'

const motivoDe = (m) => {
  const primero = m.args[0] || ''
  const apunta = m.mentions.length > 0 || /^@?\d{8,}$/.test(primero)
  return (apunta ? m.args.slice(1).join(' ') : m.argText).trim()
}

export default {
  nombres: ['warn', 'advertir'],
  reaccion: '⚠️',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'advierte a un miembro (expulsa al llegar al máximo)',
  uso: 'warn @user [motivo]',
  ejecutar: async (m) => {
    const quien = await destino(m, { uso: 'warn @user [motivo]' })
    if (!quien) return
    await sancionar(m.chat, quien.jid, motivoDe(m) || 'sin motivo')
  }
}
