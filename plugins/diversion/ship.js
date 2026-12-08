// Zyrix Bot © Axelix09
import { identidad } from '../../src/util.js'
import { arroba, negrita, barra } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'

const afinidad = (a, b) => {
  const clave = [identidad(sock, a), identidad(sock, b)].sort().join('|')
  let h = 0
  for (const c of clave) h = (h * 31 + c.charCodeAt(0)) % 101
  return h
}

export default {
  nombres: ['ship'],
  reaccion: '💘',
  soloGrupo: true,
  descripcion: 'compatibilidad de una pareja',
  uso: 'ship @user',
  categoria: 'diversion',
  ejecutar: async (m) => {
    const a = m.mentions
    if (a.length < 1) return m.reply('Mencioná a alguien: ship @user')
    const par = a.length > 1 ? a.slice(0, 2) : [m.sender, a[0]]
    const pct = afinidad(par[0], par[1])
    const veredicto = pct < 20 ? '💔 Ni en pedo' : pct < 50 ? '🤔 Hay algo, pero poquito' : pct < 80 ? '😏 Hay futuro' : '💞 ¡Almas gemelas!'
    await m.say(`💘 ${arroba(par[0])} + ${arroba(par[1])}\n${barra(pct)} ${negrita(`${pct}%`)}\n${veredicto}`, { mentions: par })
  }
}