// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { modoGrupo } from './_moderacion.js'

const comando = modoGrupo('aprobacion', 'aprobar a quienes piden entrar', 'aprobacion on|off', { on: 'on', off: 'off' },
  (c, v) => g.joinApproval(c, v), '📋')

export default { ...comando, categoria: 'ajustes' }
