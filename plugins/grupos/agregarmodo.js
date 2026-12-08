// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { modoGrupo } from './_moderacion.js'

const comando = modoGrupo('agregarmodo', 'quién puede agregar miembros', 'agregarmodo admins|todos', { admins: 'admin_add', todos: 'all_member_add' },
  (c, v) => g.memberAddMode(c, v), '➕')

export default { ...comando, categoria: 'ajustes' }
