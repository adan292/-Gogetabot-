// Zyrix Bot © Axelix09
import { texto } from './_herramientas.js'

export default texto('b64', [], 'codifica en base64', (t) => Buffer.from(t).toString('base64'), '🔐')
