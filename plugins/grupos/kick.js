// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { sobreUsuario } from './_admin.js'

export default { ...sobreUsuario('kick', ['sacar'], 'saca a un miembro', (c, u) => g.kick(c, u), '👋 Listo, lo saqué.', '👋'), categoria: 'moderacion' }