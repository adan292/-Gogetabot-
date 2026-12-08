// Zyrix Bot © Axelix09
import { azar, humanos } from '../../src/util.js'
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'

export default {
  nombres: ['quien'],
  reaccion: '👀',
  soloGrupo: true,
  descripcion: 'elige a alguien del grupo al azar',
  uso: 'quien es el más crack',
  categoria: 'diversion',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: quien se duerme primero')
    const meta = await m.group()
    const participantes = humanos(sock, meta)
    if (!participantes.length) return m.reply(chica('No encontré participantes para elegir.'))
    const elegido = azar(participantes).id
    await m.say(`🎯 ${negrita(fuenteTitulo(m.argText.slice(0, 80)))}\n${chica('Tengo la corazonada de que es')} ${arroba(elegido)}`, { mentions: [elegido] })
  }
}