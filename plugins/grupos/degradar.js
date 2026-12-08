// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { sobreUsuario } from './_admin.js'

export default sobreUsuario('degradar', ['demote'], 'quita admin', (c, u) => g.demote(c, u), '⬇️ Ya no es admin.', '⬇️')
