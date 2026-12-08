// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { sobreUsuario } from './_admin.js'

export default sobreUsuario('promover', ['promote'], 'da admin', (c, u) => g.promote(c, u), '🛡️ Ahora es admin.', '🛡️')
