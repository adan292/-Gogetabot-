// Zyrix Bot © Axelix09
import { texto } from './_herramientas.js'

export default texto('unb64', [], 'decodifica base64', (t) => Buffer.from(t, 'base64').toString('utf8'), '🔓')
