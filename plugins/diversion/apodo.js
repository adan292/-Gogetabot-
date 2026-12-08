// Zyrix Bot © Axelix09
import { arroba, negrita } from '../../src/ui.js'
import { azar, objetivo } from '../../src/util.js'

const ANIMALES = ['Zorro', 'Halcón', 'Tigre', 'Oso', 'Lobo', 'Búho', 'Pulpo', 'Cóndor', 'Yaguareté', 'Carpincho', 'Pingüino', 'Delfín']

const ADJETIVOS = ['Veloz', 'Misterioso', 'Furioso', 'Tranquilo', 'Legendario', 'Nocturno', 'Intrépido', 'Sabio', 'Dormilón', 'Imparable', 'Elegante', 'Curioso']

export default {
  nombres: ['apodo', 'alias'],
  reaccion: '🏷️',
  descripcion: 'te inventa un apodo (o se lo pone a alguien)',
  uso: 'apodo [@user]',
  categoria: 'diversion',
  ejecutar: (m) => {
    const quien = objetivo(m) || m.sender
    return m.say(`🏷️ ${arroba(quien)} ahora es ${negrita(`el ${azar(ANIMALES)} ${azar(ADJETIVOS)}`)}`, { mentions: [quien] })
  }
}
