// Zyrix Bot © Axelix09
import { bot, cfg } from '../../src/contexto.js'
import { normalizar } from '../../src/util.js'
import { resultadosBusqueda } from './_texto.js'

export default {
  nombres: ['buscar', 'buscarcmd'],
  reaccion: '🔍',
  descripcion: 'busca comandos por nombre o descripción',
  uso: 'buscar palabra',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const p = m.prefix || cfg.prefijos[0]
    const consulta = normalizar(m.argText).trim()
    if (!consulta) return m.reply(`Uso: ${p}buscar ban`)
    const encontrados = bot.list({ showHidden: bot.isOwner(m) })
      .filter((c) => [...c.names, c.description].some((t) => normalizar(t).includes(consulta)))
      .sort((a, b) => a.names[0].localeCompare(b.names[0], 'es'))
    if (!encontrados.length) return m.reply('No encontré comandos con eso 🤔')
    return m.reply(resultadosBusqueda({ consulta: m.argText, encontrados, p }))
  }
}
