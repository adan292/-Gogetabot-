// Zyrix Bot © Axelix09
import { saldo, banco, bancoHasta, ficha, carcelResto, motivoCarcel } from '../../src/economia.js'
import { arroba, negrita, duracion, chica } from '../../src/ui.js'
import { identidad, objetivo } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { CAT, yo, libro, titulo, pista, num } from './_economia.js'

export default {
  nombres: ['balance', 'saldo', 'bal', 'banco'],
  reaccion: '💳',
  ...CAT,
  descripcion: 'tu saldo o el de alguien',
  uso: 'balance [@user]',
  ejecutar: (m) => {
    const quien = objetivo(m)
    const id = quien ? identidad(sock, quien) : yo(m)
    const mano = saldo(id)
    const guardado = banco(id)
    const hasta = bancoHasta(id)
    const suma = mano + guardado
    const seguro = suma ? Math.round((guardado / suma) * 100) : 0
    const encabezado = titulo('💳', quien ? `CUENTA de ${arroba(quien)}` : 'TU CUENTA')
    const cuerpo = libro(encabezado, [['EN MANO', num(mano)], ['EN BANCO', num(guardado)]], [['TOTAL', num(suma)]])
    const f = ficha(id)
    const modo = f.bancoAuto ? 'auto' : 'manual'
    const estadoBanco = guardado && hasta > Date.now()
      ? `\n⏳ ${chica(`Banco protegido por ${duracion(hasta - Date.now())} · renovación ${modo}`)}`
      : ''
    const encierro = carcelResto(id)
    const carcel = encierro
      ? `\n🚔 ${chica(`En la c\u00e1rcel por ${motivoCarcel(id) || 'algo'} ${duracion(encierro)} m\u00e1s`)}`
      : ''
    const proteccion = suma
      ? `🛡️ ${chica('A salvo de ladrones')}  ${pista(seguro)}  ${seguro}%${estadoBanco}`
      : `${chica('Nada que proteger todavía. Probá')} ${negrita('diario')} 🎁`
    return m.say(`${cuerpo}${carcel}\n${proteccion}`, { mentions: quien ? [quien] : [] })
  }
}