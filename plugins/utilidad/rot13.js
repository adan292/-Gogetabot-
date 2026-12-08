// Zyrix Bot © Axelix09
import { texto } from './_herramientas.js'

export default texto('rot13', [], 'cifra o descifra con ROT13', (t) =>
  t.replace(/[a-z]/gi, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = c.charCodeAt(0) + 13) ? c : c - 26)), '🔄')
