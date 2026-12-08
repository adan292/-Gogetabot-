// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { negrita, recortar } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { SOLO_ADMIN } from './_gestion.js'

const MAX_NOTAS = 30

export default {
  nombres: ['addnota'],
  reaccion: '📝',
  ...SOLO_ADMIN,
  descripcion: 'guarda una nota para el grupo',
  uso: 'addnota nombre texto',
  ejecutar: (m) => {
    const nombre = normalizar(m.args[0] || '')
    const texto = m.argText.replace(/^\S+\s*/, '').trim() || m.getQuoted?.()?.text
    if (!/^[a-z0-9_-]{1,20}$/.test(nombre) || !texto) return m.reply('Uso: addnota horarios Lunes a viernes de 9 a 18\n_El nombre va sin espacios (hasta 20 caracteres). También podés responder a un mensaje._')
    const notas = { ...(grupo(m.chat).notas || {}) }
    if (!notas[nombre] && Object.keys(notas).length >= MAX_NOTAS) return m.reply(`Máximo ${MAX_NOTAS} notas.`)
    notas[nombre] = recortar(texto, 1500)
    cambiar(m.chat, 'notas', notas)
    return m.reply(`📝 Nota ${negrita(nombre)} guardada.`)
  }
}