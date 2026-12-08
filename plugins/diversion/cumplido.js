// Zyrix Bot © Axelix09
import { arroba } from '../../src/ui.js'
import { azar, objetivo } from '../../src/util.js'

const CUMPLIDOS = [
  'tiene una paciencia que ya quisiéramos todos.',
  'hace que el grupo sea un lugar más lindo.',
  'siempre tiene la respuesta justa en el momento justo.',
  'es de esas personas que alegran cualquier charla.',
  'se merece un aplauso de pie.',
  'tiene muy buen humor, y eso se nota.',
  'es un crack, sin vueltas.',
  'ayuda a los demás sin que se lo pidan.',
  'tiene más buena onda que un domingo de asado.',
  'es la prueba de que se puede ser buena gente.',
  'siempre suma, nunca resta.',
  'tiene un talento que todavía no terminó de mostrar.'
]

export default {
  nombres: ['cumplido', 'halago'],
  reaccion: '🌟',
  descripcion: 'le tira un cumplido a alguien',
  uso: 'cumplido @user',
  categoria: 'diversion',
  ejecutar: (m) => {
    const quien = objetivo(m) || m.sender
    return m.say(`🌟 ${arroba(quien)} ${azar(CUMPLIDOS)}`, { mentions: [quien] })
  }
}
