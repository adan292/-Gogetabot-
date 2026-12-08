// Zyrix Bot © Axelix09
import { texto } from './_herramientas.js'

export default texto('mock', ['sarcasmo'], 'tExTo eN mOdO sArCaStIcO', (t) => {
  let i = 0
  return [...t].map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join('')
}, '🤪')
