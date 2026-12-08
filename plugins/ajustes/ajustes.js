// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { tarjeta, chica } from '../../src/ui.js'
import { cfg } from '../../src/contexto.js'
import { si } from './_grupo.js'

export default {
  nombres: ['ajustes', 'config'],
  reaccion: '⚙️',
  soloGrupo: true,
  categoria: 'ajustes',
  descripcion: 'ver los ajustes del grupo',
  ejecutar: (m) => {
    const a = grupo(m.chat)
    return m.reply(tarjeta('Ajustes del grupo', [
      `👋 ${chica('Bienvenida:')} ${si(a.bienvenida)}`,
      `🚫 ${chica('Anti-link:')} ${si(a.antilink)}`,
      `🔗 ${chica('Anti-enlaces:')} ${si(a.antienlaces)}`,
      `🌍 ${chica('Anti-fake:')} ${si(a.antifake)}`,
      `📝 ${chica('Texto propio:')} ${chica(a.textoBienvenida ? 'sí' : 'por defecto')}`,
      `🌊 ${chica('Anti-spam:')} ${si(a.antispam)}`,
      `🤬 ${chica('Filtro de palabras:')} ${si(a.filtro)}`,
      `🛡️ ${chica('Modo admin:')} ${si(a.modoadmin)}`,
      `📣 ${chica('Avisos de admin:')} ${si(a.avisos)}`,
      `⚠️ ${chica('Advertencias máximas:')} ${a.maxWarns || cfg.advertenciasMax}`,
      a.categoriasOff?.length ? `🚫 ${chica('Categorías apagadas:')} ${chica(a.categoriasOff.join(', '))}` : null,
      a.reabrir ? `🔒 ${chica('Se abre solo:')} ${new Date(a.reabrir).toLocaleString('es-AR', { timeZone: cfg.zonaHoraria })}` : null
    ].filter(Boolean)))
  }
}