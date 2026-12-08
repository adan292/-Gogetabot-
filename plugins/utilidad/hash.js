// Zyrix Bot © Axelix09
import { createHash } from 'node:crypto'
import { negrita, mono } from '../../src/ui.js'
import { CAT } from './_codigos.js'

const ALGORITMOS = ['md5', 'sha1', 'sha256', 'sha512']

export default {
  nombres: ['hash'],
  reaccion: '#️⃣',
  ...CAT,
  descripcion: 'calcula el hash de un texto',
  uso: 'hash sha256 texto',
  ejecutar: (m) => {
    const algo = (m.args[0] || '').toLowerCase()
    const usa = ALGORITMOS.includes(algo)
    const t = (usa ? m.args.slice(1).join(' ') : m.argText) || m.getQuoted?.()?.text
    if (!t) return m.reply(`Uso: hash sha256 texto\n_Algoritmos: ${ALGORITMOS.join(', ')} (por defecto sha256)._`)
    const nombre = usa ? algo : 'sha256'
    return m.reply(`🔐 ${negrita(nombre)}\n${mono(createHash(nombre).update(t).digest('hex'))}`)
  }
}
