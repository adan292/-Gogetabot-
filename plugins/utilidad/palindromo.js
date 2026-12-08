// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['palindromo', 'capicua'],
  reaccion: '🔤',
  ...CAT,
  descripcion: 'dice si un texto se lee igual al revés',
  uso: 'palindromo anita lava la tina',
  ejecutar: (m) => {
    if (!m.argText) return m.reply('Uso: palindromo anita lava la tina')
    const limpio = normalizar(m.argText).replace(/[^a-z0-9ñ]/g, '')
    if (limpio.length < 2) return m.reply('Escribí al menos dos letras o números.')
    const es = limpio === [...limpio].reverse().join('')
    return m.reply(es ? `✅ ${negrita('Es un palíndromo')}\n_${limpio}_` : `❌ ${negrita('No es un palíndromo')}\n_${limpio}_ → _${[...limpio].reverse().join('')}_`)
  }
}
