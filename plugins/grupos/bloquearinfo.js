// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { modoGrupo } from './_moderacion.js'

const comando = modoGrupo('bloquearinfo', 'solo admins editan la info del grupo', 'bloquearinfo on|off', { on: true, off: false },
  (c, v) => (v ? g.lockInfo(c) : g.unlockInfo(c)), 'ℹ️')

export default { ...comando, categoria: 'ajustes' }
