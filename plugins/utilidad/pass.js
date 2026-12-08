// Zyrix Bot © Axelix09
import { randomInt } from 'node:crypto'
import { negrita, fuenteTitulo } from '../../src/ui.js'
import { CAT } from './_extras.js'

const CARACTERES = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?'

export default {
  nombres: ['pass', 'contrasena'],
  reaccion: '🔑',
  ...CAT,
  soloPrivado: true,
  descripcion: 'genera una contraseña segura (solo privado)',
  uso: 'pass [largo]',
  ejecutar: (m) => {
    const largo = Math.min(Math.max(parseInt(m.args[0]) || 16, 8), 64)
    const clave = Array.from({ length: largo }, () => CARACTERES[randomInt(CARACTERES.length)]).join('')
    return m.reply(`🔐 ${negrita(fuenteTitulo('Contraseña segura'))}\n\`\`\`${clave}\`\`\``)
  }
}